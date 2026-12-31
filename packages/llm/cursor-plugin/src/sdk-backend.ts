import type { AgentOptions, Run, RunResult, SDKAgent, SDKAgentInfo } from '@cursor/sdk'
import type { Config } from './config.ts'
import { CursorAgentsError, errorMessage, throwIfAborted } from './errors.ts'
import { sandboxUnsupported } from './sandbox.ts'
import { KeyedLock } from './lock.ts'
import { assertRepositoryUrl, resolveAgentCwd } from './paths.ts'
import type { CursorSdkPort } from './sdk-port.ts'
import type {
  AgentBackend,
  AgentRunOutcome,
  AgentRuntime,
  AgentSummary,
  CancelRunInput,
  CreateAgentInput,
  GetAgentInput,
  ListAgentsInput,
  ModelSummary,
  SendAgentInput,
} from './types.ts'

interface HandleRecord {
  agent: SDKAgent
  runtime: AgentRuntime
  cwd: string
  repository: string
  lastRun?: Run
}

/** Options for the Cursor SDK agent backend. */
export interface SdkBackendOptions {
  config: Config
  readConfig?: (() => Config) | undefined
  workspaceRoot: string
  apiKey?: string | undefined
  resolveApiKey?: (() => Promise<string | undefined> | string | undefined) | undefined
  sdk: CursorSdkPort
  forceRuntime?: AgentRuntime | undefined
}

/** Independent Cursor agents created through the Cursor SDK. */
export class SdkAgentBackend implements AgentBackend {
  readonly transport = 'sdk' as const
  private readonly handles = new Map<string, HandleRecord>()
  private readonly locks = new KeyedLock()
  private readonly resumes = new KeyedLock()
  private readonly readConfig: () => Config
  private readonly workspaceRoot: string
  private readonly apiKey: string | undefined
  private readonly resolveApiKey: (() => Promise<string | undefined> | string | undefined) | undefined
  private readonly sdk: CursorSdkPort
  private readonly forceRuntime: AgentRuntime | undefined

  constructor(options: SdkBackendOptions) {
    this.readConfig = options.readConfig ?? (() => options.config)
    this.workspaceRoot = options.workspaceRoot
    this.apiKey = options.apiKey
    this.resolveApiKey = options.resolveApiKey
    this.sdk = options.sdk
    this.forceRuntime = options.forceRuntime
  }

  private get config(): Config {
    return this.readConfig()
  }

  private async currentApiKey(): Promise<string | undefined> {
    const resolved = this.resolveApiKey ? await this.resolveApiKey() : this.apiKey
    return resolved?.trim() || undefined
  }

  async create(input: CreateAgentInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    throwIfAborted(signal)
    const runtime = this.resolveRuntime(input.runtime)
    const cwd = runtime === 'local'
      ? resolveAgentCwd(input.cwd, this.workspaceRoot, this.config.allowCwdOutsideWorkspace)
      : ''
    const repository = runtime === 'cloud'
      ? this.resolveRepository(input.repository)
      : ''

    const agent = await this.createAgent(await this.buildCreateOptions({
      runtime,
      cwd,
      repository,
      startingRef: input.startingRef,
      model: input.model,
      name: input.name,
      autoCreatePr: input.autoCreatePr,
    }))

    this.handles.set(agent.agentId, { agent, runtime, cwd, repository })

    const prompt = input.prompt
    if (!prompt?.trim()) {
      return emptyOutcome(this.transport, runtime, agent.agentId, cwd, repository)
    }

    return this.locks.run(agent.agentId, () => this.runPrompt(agent.agentId, prompt, {
      runtime,
      cwd,
      model: input.model,
      wait: input.wait,
    }, signal))
  }

  async send(input: SendAgentInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    throwIfAborted(signal)
    if (!input.prompt.trim()) {
      throw new CursorAgentsError('INVALID_PROMPT', 'prompt is required.')
    }
    await this.ensureHandle(input.agentId, input.runtime, input.cwd)
    return this.locks.run(input.agentId, () => this.runPrompt(input.agentId, input.prompt, input, signal))
  }

  async get(input: GetAgentInput, signal: AbortSignal): Promise<AgentSummary> {
    throwIfAborted(signal)
    const runtime = this.detectRuntime(input.agentId, input.runtime)
    if (runtime === 'cloud') {
      const apiKey = await this.currentApiKey()
      const info = await this.sdk.get(input.agentId, apiKey ? { apiKey } : undefined)
      return summarize(info, 'cloud')
    }

    const handle = this.handles.get(input.agentId)
    if (handle) {
      return {
        agentId: handle.agent.agentId,
        name: handle.agent.agentId,
        runtime: 'local',
        summary: '',
        status: handle.lastRun?.status ?? 'idle',
        cwd: handle.cwd,
        repository: '',
      }
    }

    const cwd = resolveAgentCwd(input.cwd, this.workspaceRoot, this.config.allowCwdOutsideWorkspace)
    const listed = await this.sdk.list({ runtime: 'local', cwd, limit: 100 })
    const match = listed.items.find(item => item.agentId === input.agentId)
    if (!match) {
      throw new CursorAgentsError('AGENT_NOT_FOUND', `No local Cursor agent ${input.agentId} in ${cwd}.`)
    }
    return summarize(match, 'local')
  }

  async list(input: ListAgentsInput, signal: AbortSignal): Promise<AgentSummary[]> {
    throwIfAborted(signal)
    const runtime = this.resolveRuntime(input.runtime)
    if (runtime === 'cloud') {
      const apiKey = await this.currentApiKey()
      const listed = await this.sdk.list({
        runtime: 'cloud',
        limit: input.limit ?? 20,
        ...(apiKey ? { apiKey } : {}),
      })
      return listed.items.map(item => summarize(item, 'cloud'))
    }

    const cwd = resolveAgentCwd(input.cwd, this.workspaceRoot, this.config.allowCwdOutsideWorkspace)
    const listed = await this.sdk.list({ runtime: 'local', cwd, limit: input.limit ?? 20 })
    return listed.items.map(item => summarize(item, 'local'))
  }

  async cancel(input: CancelRunInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    throwIfAborted(signal)
    const handle = this.handles.get(input.agentId)
    const runtime = this.detectRuntime(input.agentId, input.runtime ?? handle?.runtime)
    if (handle?.lastRun && handle.lastRun.id === input.runId) {
      await handle.lastRun.cancel()
    } else if (runtime === 'cloud') {
      const apiKey = await this.currentApiKey()
      await this.sdk.cancelRun(input.runId, {
        runtime: 'cloud',
        agentId: input.agentId,
        ...(apiKey ? { apiKey } : {}),
      })
    } else {
      const cwd = resolveAgentCwd(input.cwd ?? handle?.cwd, this.workspaceRoot, this.config.allowCwdOutsideWorkspace)
      await this.sdk.cancelRun(input.runId, { runtime: 'local', cwd })
    }

    return {
      transport: this.transport,
      runtime,
      agentId: input.agentId,
      runId: input.runId,
      status: 'cancelled',
      result: '',
      cwd: handle?.cwd ?? '',
      repository: handle?.repository ?? '',
      branch: '',
      prUrl: '',
      durationMs: 0,
      error: '',
    }
  }

  async listModels(signal: AbortSignal): Promise<ModelSummary[]> {
    throwIfAborted(signal)
    const models = await this.sdk.listModels(await this.currentApiKey())
    return models.map(model => ({
      id: model.id,
      displayName: model.displayName,
      description: model.description ?? '',
    }))
  }

  async dispose(): Promise<void> {
    for (const handle of this.handles.values()) {
      try {
        await handle.agent[Symbol.asyncDispose]()
      } catch {
        handle.agent.close()
      }
    }
    this.handles.clear()
  }

  private async runPrompt(
    agentId: string,
    prompt: string,
    input: { runtime?: AgentRuntime | undefined; cwd?: string | undefined; model?: string | undefined; wait?: boolean | undefined },
    signal: AbortSignal,
  ): Promise<AgentRunOutcome> {
    const handle = this.handles.get(agentId)
    if (!handle) {
      throw new CursorAgentsError('AGENT_NOT_FOUND', `Cursor agent ${agentId} is not open in this process.`)
    }

    if (handle.lastRun && !isTerminalRun(handle.lastRun.status)) {
      await handle.lastRun.wait().catch(() => undefined)
    }

    const run = await handle.agent.send(prompt, {
      signal,
      ...(input.model ? { model: { id: input.model } } : {}),
    })
    handle.lastRun = run

    const wait = input.wait ?? this.config.waitForResult
    if (!wait) {
      return {
        transport: this.transport,
        runtime: handle.runtime,
        agentId,
        runId: run.id,
        status: run.status,
        result: '',
        cwd: handle.cwd,
        repository: handle.repository,
        branch: '',
        prUrl: '',
        durationMs: 0,
        error: '',
      }
    }

    const onAbort = () => {
      void run.cancel()
    }
    signal.addEventListener('abort', onAbort, { once: true })
    try {
      const streamed = await collectAssistantText(run, signal)
      const result = await run.wait()
      return outcomeFromRun(this.transport, handle, result, streamed)
    } catch (error) {
      if (signal.aborted) {
        await run.cancel().catch(() => undefined)
      }
      throw error
    } finally {
      signal.removeEventListener('abort', onAbort)
    }
  }

  private async ensureHandle(agentId: string, runtime: AgentRuntime | undefined, cwd: string | undefined): Promise<void> {
    if (this.handles.has(agentId)) return
    await this.resumes.run(agentId, async () => {
      if (this.handles.has(agentId)) return
      const resolvedRuntime = this.detectRuntime(agentId, runtime)
      const resolvedCwd = resolvedRuntime === 'local'
        ? resolveAgentCwd(cwd, this.workspaceRoot, this.config.allowCwdOutsideWorkspace)
        : ''
      const agent = await this.resumeAgent(agentId, await this.buildCreateOptions({
        runtime: resolvedRuntime,
        cwd: resolvedCwd,
        repository: resolvedRuntime === 'cloud' ? this.resolveRepository() : '',
      }))
      this.handles.set(agentId, {
        agent,
        runtime: resolvedRuntime,
        cwd: resolvedCwd,
        repository: resolvedRuntime === 'cloud' ? this.resolveRepository() : '',
      })
    })
  }

  private async createAgent(options: AgentOptions): Promise<SDKAgent> {
    try {
      return await this.sdk.create(options)
    } catch (error) {
      const retry = withoutSandbox(options, error)
      if (!retry) throw error
      return await this.sdk.create(retry)
    }
  }

  private async resumeAgent(agentId: string, options: AgentOptions): Promise<SDKAgent> {
    try {
      return await this.sdk.resume(agentId, options)
    } catch (error) {
      const retry = withoutSandbox(options, error)
      if (!retry) throw error
      return await this.sdk.resume(agentId, retry)
    }
  }

  private async buildCreateOptions(input: {
    runtime: AgentRuntime
    cwd: string
    repository: string
    startingRef?: string | undefined
    model?: string | undefined
    name?: string | undefined
    autoCreatePr?: boolean | undefined
  }): Promise<AgentOptions> {
    const apiKey = await this.currentApiKey()
    const options: AgentOptions = {
      model: { id: input.model?.trim() || this.config.model },
      ...(apiKey ? { apiKey } : {}),
      ...(input.name?.trim() ? { name: input.name.trim() } : {}),
    }

    if (input.runtime === 'local') {
      options.local = {
        cwd: input.cwd,
        sandboxOptions: { enabled: this.config.sandbox },
      }
      return options
    }

    options.cloud = {
      autoCreatePR: input.autoCreatePr ?? this.config.autoCreatePr,
      ...(input.repository
        ? {
          repos: [{
            url: input.repository,
            startingRef: input.startingRef?.trim() || this.config.cloudStartingRef,
          }],
        }
        : { repos: [] }),
    }
    return options
  }

  private resolveRuntime(requested?: AgentRuntime): AgentRuntime {
    if (this.forceRuntime) return this.forceRuntime
    return requested ?? 'local'
  }

  private detectRuntime(agentId: string, requested?: AgentRuntime): AgentRuntime {
    if (requested) return requested
    if (this.forceRuntime) return this.forceRuntime
    return agentId.startsWith('bc-') ? 'cloud' : 'local'
  }

  private resolveRepository(requested?: string): string {
    const value = requested?.trim() || this.config.cloudRepository.trim()
    if (!value) return ''
    return assertRepositoryUrl(value)
  }
}

async function collectAssistantText(run: Run, signal: AbortSignal): Promise<string> {
  if (!run.supports('stream')) return ''
  let text = ''
  try {
    for await (const event of run.stream()) {
      throwIfAborted(signal)
      if (event.type !== 'assistant') continue
      for (const block of event.message.content) {
        if (block.type === 'text') text += block.text
      }
    }
  } catch (error) {
    if (signal.aborted) throw error
    // wait() remains the source of truth when streaming is unavailable.
  }
  return text
}

function outcomeFromRun(
  transport: 'sdk' | 'mcp',
  handle: HandleRecord,
  result: RunResult,
  streamed: string,
): AgentRunOutcome {
  const branch = result.git?.branches[0]
  return {
    transport,
    runtime: handle.runtime,
    agentId: handle.agent.agentId,
    runId: result.id,
    status: result.status,
    result: result.result?.trim() || streamed,
    cwd: handle.cwd,
    repository: handle.repository || branch?.repoUrl || '',
    branch: branch?.branch ?? '',
    prUrl: branch?.prUrl ?? '',
    durationMs: result.durationMs ?? 0,
    error: result.error?.message ? errorMessage(result.error.message) : '',
  }
}

function emptyOutcome(
  transport: 'sdk' | 'mcp',
  runtime: AgentRuntime,
  agentId: string,
  cwd: string,
  repository: string,
): AgentRunOutcome {
  return {
    transport,
    runtime,
    agentId,
    runId: '',
    status: 'created',
    result: '',
    cwd,
    repository,
    branch: '',
    prUrl: '',
    durationMs: 0,
    error: '',
  }
}

function withoutSandbox(options: AgentOptions, error: unknown): AgentOptions | undefined {
  const local = options.local
  if (!local?.sandboxOptions?.enabled || !sandboxUnsupported(error)) return undefined
  return {
    ...options,
    local: {
      ...local,
      sandboxOptions: { ...local.sandboxOptions, enabled: false },
    },
  }
}

function isTerminalRun(status: string): boolean {
  return status === 'finished' || status === 'error' || status === 'cancelled'
}

function summarize(info: SDKAgentInfo, runtime: AgentRuntime): AgentSummary {
  const local = info.runtime === 'local' ? info : undefined
  const cloud = info.runtime === 'cloud' ? info : undefined
  return {
    agentId: info.agentId,
    name: info.name,
    runtime: info.runtime ?? runtime,
    summary: info.summary,
    status: info.status ?? cloud?.lifecycleStatus ?? '',
    cwd: local?.cwd ?? '',
    repository: cloud?.repos?.[0] ?? '',
  }
}
