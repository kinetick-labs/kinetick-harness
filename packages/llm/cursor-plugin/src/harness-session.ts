import { randomUUID } from 'node:crypto'
import type { AgentOptions, ModelParameterValue, Run, SDKAgent, SDKCustomTool, SDKJsonValue, SDKMessage } from '@cursor/sdk'
import type { TokenUsage } from '@kinetick-labs/kh-llm'
import { KeyedLock } from './lock.ts'
import { ERROR_CODES, Reply } from './reply.ts'
import { CursorAgentsError, errorMessage } from './errors.ts'
import { sandboxUnsupported } from './sandbox.ts'
import {
  asObject,
  fingerprint,
  hash,
  incrementText,
  renderTranscript,
  systemPromptAddition,
  textOf,
  toolResultForCursor,
  toolsKeyOf,
  type Transcript,
  type TranscriptMessage,
  type TranscriptTool,
} from './transcript.ts'

const HANDOFF_DEBOUNCE_MS = 40
const CANCEL_WAIT_MS = 15_000
const ANON_PREFIX = 'anon:'

/** Creates the Cursor SDK agent used for one Harness session turn. */
export interface HarnessAgentFactory {
  create(options: AgentOptions): Promise<SDKAgent>
}

/** One Harness model turn forwarded to a Cursor agent. */
export interface TurnRequest {
  model: string
  modelParams?: ModelParameterValue[] | undefined
  transcript: Transcript
  apiKey: string | undefined
  sessionKey: string
  cwd: string
  sandbox: boolean
  signal?: AbortSignal | undefined
  reply: Reply
}

interface PendingCall {
  id: string
  name: string
  args: Record<string, unknown>
  handed: boolean
  resolve: (result: { content: Array<{ type: 'text'; text: string }>; isError: boolean }) => void
}

type Results = Array<{ call: PendingCall; message: TranscriptMessage; extra?: string }>
type Plan =
  | { kind: 'fresh' }
  | { kind: 'send'; text: string }
  | { kind: 'results'; results: Results }

class LiveSession {
  agent: SDKAgent | undefined
  run: Run | undefined
  events: SDKMessage[] = []
  runDone = true
  runResult: Awaited<ReturnType<Run['wait']>> | undefined
  runError: unknown
  sentFirst = false
  pending: PendingCall[] = []
  lastCallAt = 0
  toolsKey = ''
  toolNames: string[] = []
  systemPrompt = ''
  seen: string[] = []
  busy = false
  closed = false
  private wakers: Array<() => void> = []

  constructor(
    readonly key: string,
    readonly signature: string,
  ) {}

  wake(): void {
    const wakers = this.wakers
    this.wakers = []
    for (const wake of wakers) wake()
  }

  waitForChange(ms?: number): Promise<void> {
    return new Promise((resolve) => {
      const timer = ms === undefined ? undefined : setTimeout(resolve, ms)
      this.wakers.push(() => {
        if (timer) clearTimeout(timer)
        resolve()
      })
    })
  }

  registerCall(name: string, args: unknown, toolCallId: string | undefined): Promise<{
    content: Array<{ type: 'text'; text: string }>
    isError: boolean
  }> {
    return new Promise((resolve) => {
      this.pending.push({
        id: toolCallId || `call_${name}_${Date.now().toString(36)}_${this.pending.length}`,
        name,
        args: asObject(args),
        handed: false,
        resolve,
      })
      this.lastCallAt = Date.now()
      this.wake()
    })
  }

  startRun(run: Run): void {
    this.run = run
    this.events = []
    this.runDone = false
    this.runResult = undefined
    this.runError = undefined
    void (async () => {
      try {
        for await (const message of run.stream()) {
          this.events.push(message)
          this.wake()
        }
      } catch (error) {
        this.runError = error
      }
      try {
        this.runResult = await run.wait()
      } catch (error) {
        this.runError ??= error
      }
      this.runDone = true
      this.wake()
    })()
  }

  close(): void {
    if (this.closed) return
    this.closed = true
    for (const pending of this.pending) {
      settle(() => {
        pending.resolve({
          content: [{ type: 'text', text: 'Cancelled by the host.' }],
          isError: true,
        })
      })
    }
    this.pending = []
    settle(() => {
      void Promise.resolve(this.run?.cancel()).catch(() => undefined)
    })
    settle(() => this.agent?.close())
    this.wake()
  }
}

function settle(fn: () => void): void {
  try {
    fn()
  } catch (error) {
    void error /* best effort */
  }
}

const sendable = (message: TranscriptMessage) => message.role === 'user' || message.role === 'developer'

/**
 * Session key for a Harness turn. Auxiliary and anonymous calls get a fresh key.
 * @param sessionId - Harness session id, when the call belongs to a session.
 * @param _transcript - unused transcript kept for the call signature.
 * @param purpose - auxiliary purpose, when the call is not a session turn.
 * @returns the session key used to reuse or isolate the Cursor agent.
 */
export function sessionKeyFor(
  sessionId: unknown,
  _transcript: Transcript,
  purpose?: string,
): string {
  if (!purpose && typeof sessionId === 'string' && sessionId) return sessionId
  return `${ANON_PREFIX}${purpose ?? 'oneshot'}:${randomUUID()}`
}

/**
 * Decide whether the next turn can continue the live Cursor session.
 * @param session - live session, when one exists.
 * @param messages - transcript messages for the next turn.
 * @returns a fresh start, a follow-up send, or tool results for the open run.
 */
export function planIncrement(session: LiveSession | undefined, messages: TranscriptMessage[]): Plan {
  if (!session || session.closed || !session.sentFirst || messages.length <= session.seen.length) {
    return { kind: 'fresh' }
  }
  if (session.seen.some((seen, index) => {
    const message = messages[index]
    return message !== undefined && fingerprint(message) !== seen
  })) {
    return { kind: 'fresh' }
  }

  const added = messages.slice(session.seen.length)
  const handed = session.pending.filter(pending => pending.handed)

  if (handed.length) {
    if (session.runDone) return { kind: 'fresh' }
    const results: Results = []
    let index = 0
    for (; index < added.length && added[index]?.role === 'toolResult'; index++) {
      const message = added[index]
      if (message === undefined) break
      const call = handed.find(pending => pending.id === message.toolCallId)
      if (!call || results.some(result => result.call === call)) return { kind: 'fresh' }
      results.push({ call, message })
    }
    if (results.length !== handed.length) return { kind: 'fresh' }
    const steering = added.slice(index)
    if (!steering.every(sendable)) return { kind: 'fresh' }
    const text = steering.map(incrementText).filter(Boolean).join('\n\n')
    const last = results[results.length - 1]
    if (text && last) last.extra = `[The user sent this message while the tool was running]\n${text}`
    return { kind: 'results', results }
  }

  if (!session.runDone || session.pending.length || !added.every(sendable)) return { kind: 'fresh' }
  return { kind: 'send', text: added.map(incrementText).filter(Boolean).join('\n\n') }
}

/** Keeps one Cursor agent per Harness session and serializes turns on that session. */
export class HarnessSessionStore {
  private readonly sessions = new Map<string, LiveSession>()
  private readonly locks = new KeyedLock()
  private sandboxBlocked = false

  constructor(private readonly factory: HarnessAgentFactory) {}

  /**
   * Number of live Cursor sessions.
   * @returns the session count.
   */
  sessionCount(): number {
    return this.sessions.size
  }

  /** Close every live Cursor session. */
  closeAll(): void {
    for (const session of this.sessions.values()) session.close()
    this.sessions.clear()
  }

  /**
   * Run one Harness turn on the session's Cursor agent.
   * @param request - model, transcript, and reply sink for the turn.
   */
  async runTurn(request: TurnRequest): Promise<void> {
    return this.locks.run(request.sessionKey, () => this.runTurnLocked(request))
  }

  private async runTurnLocked(request: TurnRequest): Promise<void> {
    const sandbox = request.sandbox && !this.sandboxBlocked
    try {
      await this.runTurnOnce(request, sandbox)
    } catch (error) {
      if (!sandbox || !sandboxUnsupported(error)) throw error
      this.sandboxBlocked = true
      await this.runTurnOnce(request, false)
    }
  }

  private async runTurnOnce(request: TurnRequest, sandbox: boolean): Promise<void> {
    const { transcript, apiKey, sessionKey, cwd, reply, signal } = request
    if (!apiKey) {
      reply.finish(
        'error',
        'No Cursor API key. Save one in Settings → Models, with kh-cursor-plugin key set, or in the environment.',
        ERROR_CODES.missingKey,
      )
      return
    }

    const signature = hash(JSON.stringify({ id: request.model, params: request.modelParams ?? [] }))
    let session = this.sessions.get(sessionKey)
    if (session && (session.closed || session.signature !== signature)) {
      this.drop(session)
      session = undefined
    }

    let plan = planIncrement(session, transcript.messages)
    let note = ''
    if (session && plan.kind !== 'fresh') {
      const addition = systemPromptAddition(session.systemPrompt, transcript.systemPrompt)
      if (addition === undefined) plan = { kind: 'fresh' }
      else note = addition
    }
    if (session && plan.kind === 'fresh') {
      this.drop(session)
      session = undefined
    }

    const onAbort = () => session?.wake()
    signal?.addEventListener('abort', onAbort, { once: true })
    let retryWithoutSandbox = false

    try {
      if (!session || plan.kind === 'fresh') {
        session = await this.open(sessionKey, signature, request.model, request.modelParams, transcript, apiKey, cwd, sandbox)
        session.busy = true
        await this.sendFirst(session, transcript)
      } else if (plan.kind === 'send') {
        session.busy = true
        const text = [note, addedToolsNote(session, transcript.tools), plan.text].filter(Boolean).join('\n\n')
        const agent = session.agent
        if (!agent) throw new CursorAgentsError('AGENT_NOT_FOUND', 'Cursor agent missing for session.')
        session.startRun(await agent.send(text, this.sendOptions(session, transcript.tools)))
        session.systemPrompt = transcript.systemPrompt
      } else if (note || session.toolsKey !== toolsKeyOf(transcript.tools)) {
        session.busy = true
        const continued = await this.continueWithNewTools(session, plan.results, transcript, note)
        if (!continued) {
          this.drop(session)
          session = await this.open(sessionKey, signature, request.model, request.modelParams, transcript, apiKey, cwd, sandbox)
          session.busy = true
          await this.sendFirst(session, transcript)
        }
      } else {
        session.busy = true
        for (const result of plan.results) {
          session.pending = session.pending.filter(pending => pending !== result.call)
          result.call.resolve(toolResultForCursor(result.message, result.extra))
        }
      }

      session.seen = transcript.messages.map(fingerprint)
      await this.collect(session, reply, signal, sessionKey)
    } catch (error) {
      if (session) this.drop(session)
      if (sandbox && sandboxUnsupported(error)) {
        retryWithoutSandbox = true
        throw error
      }
      reply.finish(
        signal?.aborted ? 'aborted' : 'error',
        error instanceof Error ? error.message : String(error),
      )
    } finally {
      signal?.removeEventListener('abort', onAbort)
      if (session && !session.closed) session.busy = false
      if (!retryWithoutSandbox) reply.finish('error', 'Cursor turn ended without a result')
    }
  }

  private async collect(
    session: LiveSession,
    reply: Reply,
    signal: AbortSignal | undefined,
    sessionKey: string,
  ): Promise<void> {
    for (;;) {
      while (session.events.length) {
        const message = session.events.shift()
        if (message?.type === 'thinking' && message.text) reply.thinking(message.text)
        else if (message?.type === 'assistant') {
          for (const block of message.message.content) {
            if (block.type === 'text' && block.text) reply.text(block.text)
          }
        }
      }

      if (signal?.aborted) {
        this.drop(session)
        reply.finish('aborted')
        return
      }

      const fresh = session.pending.filter(pending => !pending.handed)
      if (fresh.length) {
        const wait = session.lastCallAt + HANDOFF_DEBOUNCE_MS - Date.now()
        if (wait > 0) {
          await session.waitForChange(wait)
          continue
        }
        for (const pending of fresh) pending.handed = true
        reply.toolCalls(fresh.map(pending => ({
          id: pending.id,
          name: pending.name,
          arguments: pending.args,
        })))
        reply.finish('toolUse')
        session.seen.push(fingerprint(reply.message))
        return
      }

      if (!session.runDone) {
        await session.waitForChange()
        continue
      }

      const result = session.runResult
      const status = result?.status ?? (session.runError ? 'error' : 'finished')
      if (status === 'finished') {
        reply.usage = usageFrom(result?.usage)
        session.run = undefined
        reply.finish('stop')
        session.seen.push(fingerprint(reply.message))
        if (sessionKey.startsWith(ANON_PREFIX)) this.drop(session)
        return
      }

      this.drop(session)
      const error = result?.error?.message
        ?? (session.runError !== undefined ? errorMessage(session.runError) : undefined)
      if (error && sandboxUnsupported(error)) throw new Error(error)
      reply.finish(status === 'cancelled' ? 'aborted' : 'error', error)
      return
    }
  }

  private async open(
    key: string,
    signature: string,
    model: string,
    modelParams: ModelParameterValue[] | undefined,
    transcript: Transcript,
    apiKey: string,
    cwd: string,
    sandbox: boolean,
  ): Promise<LiveSession> {
    const session = new LiveSession(key, signature)
    session.systemPrompt = transcript.systemPrompt
    const customTools = this.customTools(session, transcript.tools)
    const selection = modelParams?.length ? { id: model, params: modelParams } : { id: model }
    session.agent = await this.factory.create({
      model: selection,
      apiKey,
      tools: ['mcp'],
      local: {
        cwd,
        settingSources: [],
        sandboxOptions: { enabled: sandbox },
        customTools,
      },
    })
    this.sessions.set(key, session)
    return session
  }

  private async sendFirst(session: LiveSession, transcript: Transcript): Promise<void> {
    session.sentFirst = true
    session.toolsKey = toolsKeyOf(transcript.tools)
    session.toolNames = transcript.tools.map(tool => tool.name)
    const agent = session.agent
    if (!agent) throw new CursorAgentsError('AGENT_NOT_FOUND', 'Cursor agent missing for session.')
    const run = await agent.send(renderTranscript(transcript.systemPrompt, transcript.messages))
    session.startRun(run)
  }

  private sendOptions(session: LiveSession, tools: TranscriptTool[]) {
    return { local: { customTools: this.customTools(session, tools) } }
  }

  private customTools(session: LiveSession, tools: TranscriptTool[]): Record<string, SDKCustomTool> {
    session.toolsKey = toolsKeyOf(tools)
    session.toolNames = tools.map(tool => tool.name)
    const custom: Record<string, SDKCustomTool> = {}
    for (const tool of tools) {
      custom[tool.name] = {
        description: tool.description || tool.name,
        inputSchema: tool.parameters as Record<string, SDKJsonValue>,
        execute: (args, context) => session.registerCall(tool.name, args, context.toolCallId),
      }
    }
    return custom
  }

  private async continueWithNewTools(
    session: LiveSession,
    results: Results,
    transcript: Transcript,
    note: string,
  ): Promise<boolean> {
    settle(() => {
      void Promise.resolve(session.run?.cancel()).catch(() => undefined)
    })
    const deadline = Date.now() + CANCEL_WAIT_MS
    while (!session.runDone && Date.now() < deadline) await session.waitForChange(deadline - Date.now())
    if (!session.runDone) return false

    for (const pending of session.pending) {
      settle(() => {
        pending.resolve({
          content: [{ type: 'text', text: 'Delivered in the next message.' }],
          isError: false,
        })
      })
    }
    session.pending = []

    const parts = [
      '[Tool results for your last tool calls. The run was restarted because the host tools or system prompt changed; the tools on this request are current.]',
    ]
    for (const result of results) {
      parts.push(`### ${result.call.name} (${result.call.id})${result.message.isError ? ' [error]' : ''}\n${textOf(result.message.content) || '(no output)'}`)
      if (result.extra) parts.push(result.extra)
    }
    if (note) parts.push(note)
    const added = addedToolsNote(session, transcript.tools)
    if (added) parts.push(added)
    parts.push('Continue the task.')

    const agent = session.agent
    if (!agent) throw new CursorAgentsError('AGENT_NOT_FOUND', 'Cursor agent missing for session.')
    const run = await agent.send(parts.join('\n\n'), this.sendOptions(session, transcript.tools))
    session.startRun(run)
    session.systemPrompt = transcript.systemPrompt
    return true
  }

  private drop(session: LiveSession): void {
    session.close()
    if (this.sessions.get(session.key) === session) this.sessions.delete(session.key)
  }
}

function addedToolsNote(session: LiveSession, tools: TranscriptTool[]): string {
  const added = tools.map(tool => tool.name).filter(name => name && !session.toolNames.includes(name))
  return added.length
    ? `[Tool update: these tools were added and are now available: ${added.join(', ')}.]`
    : ''
}

function usageFrom(usage: {
  inputTokens: number
  outputTokens: number
  cacheReadTokens?: number
  cacheWriteTokens?: number
  totalTokens?: number
  reasoningTokens?: number
} | undefined): TokenUsage | undefined {
  if (!usage) return undefined
  return {
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    ...(usage.cacheReadTokens ? { cacheReadTokens: usage.cacheReadTokens } : {}),
    ...(usage.cacheWriteTokens ? { cacheWriteTokens: usage.cacheWriteTokens } : {}),
    ...(usage.totalTokens ? { totalTokens: usage.totalTokens } : {}),
    ...(usage.reasoningTokens ? { reasoningTokens: usage.reasoningTokens } : {}),
  }
}
