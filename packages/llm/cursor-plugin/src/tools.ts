import { defineTool } from '@kinetick-labs/kh-tools'
import type { Config } from './config.ts'
import { parseMcpSwitch, type SessionSettingsStore } from './session-settings.ts'
import type { AgentBackend, ModelSummary } from './types.ts'

const runOutcomeSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    transport: { type: 'string' },
    runtime: { type: 'string' },
    agentId: { type: 'string' },
    runId: { type: 'string' },
    status: { type: 'string' },
    result: { type: 'string' },
    cwd: { type: 'string' },
    repository: { type: 'string' },
    branch: { type: 'string' },
    prUrl: { type: 'string' },
    durationMs: { type: 'number' },
    error: { type: 'string' },
  },
} as const

const agentSummarySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    agentId: { type: 'string' },
    name: { type: 'string' },
    runtime: { type: 'string' },
    summary: { type: 'string' },
    status: { type: 'string' },
    cwd: { type: 'string' },
    repository: { type: 'string' },
  },
} as const

/**
 * Register the Cursor agent tools on the Harness tool registry.
 * @param register - registry callback.
 * @param backend - agent backend the tools call.
 * @param config - plugin configuration used for defaults.
 * @param settings - session settings used for the MCP override.
 */
export function registerCursorAgentTools(
  register: (tool: ReturnType<typeof defineTool>) => void,
  backend: AgentBackend,
  config: Config,
  settings?: SessionSettingsStore,
): void {
  register(defineTool({
    name: 'cursor_create_agent',
    description:
      'Create a Cursor agent. Default runtime follows this session’s MCP setting: local SDK when MCP is off, cloud MCP when MCP is on. Pass runtime to override that default for this call.',
    parameters: {
      prompt: { type: 'string', description: 'Optional first task for the new agent.' },
      runtime: { type: 'string', enum: ['local', 'cloud'], description: 'local uses the Cursor SDK on this machine. cloud runs in Cursor cloud, through MCP when useMcp is enabled.' },
      cwd: { type: 'string', description: 'Workspace directory for a local agent. Defaults to the plugin cwd.' },
      repository: { type: 'string', description: 'HTTPS repository URL for a cloud agent.' },
      startingRef: { type: 'string', description: 'Branch or commit for a cloud agent.' },
      model: { type: 'string', description: 'Cursor model id. Defaults to the plugin model.' },
      name: { type: 'string', description: 'Human-readable agent name.' },
      autoCreatePr: { type: 'boolean', description: 'Ask a cloud agent to open a pull request when it finishes.' },
      wait: { type: 'boolean', description: 'Wait for the first run to finish. Defaults to the plugin waitForResult setting.' },
    },
    output: {
      schema: runOutcomeSchema,
      render: (_args, value) => [{ type: 'text', text: renderOutcome(value) }],
    },
    timeoutMs: config.timeoutMs,
    async execute(args, exec) {
      return backend.create({
        sessionId: sessionIdOf(exec),
        prompt: args.prompt,
        runtime: asRuntime(args.runtime),
        cwd: args.cwd,
        repository: args.repository,
        startingRef: args.startingRef,
        model: args.model,
        name: args.name,
        autoCreatePr: args.autoCreatePr,
        wait: args.wait,
      }, exec.signal)
    },
  }))

  register(defineTool({
    name: 'cursor_send',
    description: 'Send a follow-up prompt to an existing Cursor agent created by cursor_create_agent.',
    parameters: {
      agentId: { type: 'string', required: true, description: 'Agent id from cursor_create_agent. Local ids start with agent-, cloud ids start with bc-.' },
      prompt: { type: 'string', required: true, description: 'Follow-up instruction.' },
      runtime: { type: 'string', enum: ['local', 'cloud'], description: 'Override runtime detection from the agent id.' },
      cwd: { type: 'string', description: 'Local workspace used when resuming a local agent.' },
      model: { type: 'string', description: 'Optional model override for this run.' },
      wait: { type: 'boolean', description: 'Wait for the run to finish.' },
    },
    output: {
      schema: runOutcomeSchema,
      render: (_args, value) => [{ type: 'text', text: renderOutcome(value) }],
    },
    timeoutMs: config.timeoutMs,
    async execute(args, exec) {
      return backend.send({
        sessionId: sessionIdOf(exec),
        agentId: args.agentId,
        prompt: args.prompt,
        runtime: asRuntime(args.runtime),
        cwd: args.cwd,
        model: args.model,
        wait: args.wait,
      }, exec.signal)
    },
  }))

  register(defineTool({
    name: 'cursor_get_agent',
    description: 'Read metadata for one Cursor agent.',
    parameters: {
      agentId: { type: 'string', required: true, description: 'Agent id to look up.' },
      runtime: { type: 'string', enum: ['local', 'cloud'] },
      cwd: { type: 'string', description: 'Local workspace used to find a local agent.' },
    },
    output: {
      schema: agentSummarySchema,
      render: (_args, value) => [{ type: 'text', text: renderSummary(value) }],
    },
    async execute(args, exec) {
      return backend.get({
        sessionId: sessionIdOf(exec),
        agentId: args.agentId,
        runtime: asRuntime(args.runtime),
        cwd: args.cwd,
      }, exec.signal)
    },
  }))

  register(defineTool({
    name: 'cursor_list_agents',
    description: 'List Cursor agents for the current local workspace or cloud account.',
    parameters: {
      runtime: { type: 'string', enum: ['local', 'cloud'] },
      cwd: { type: 'string' },
      limit: { type: 'integer', description: 'Maximum agents to return.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          agents: { type: 'array', items: agentSummarySchema },
        },
      },
      render: (_args, value) => [{ type: 'text', text: renderList(value.agents) }],
    },
    async execute(args, exec) {
      const agents = await backend.list({
        sessionId: sessionIdOf(exec),
        runtime: asRuntime(args.runtime),
        cwd: args.cwd,
        limit: args.limit,
      }, exec.signal)
      return { agents }
    },
  }))

  register(defineTool({
    name: 'cursor_cancel_run',
    description: 'Cancel a running Cursor agent run.',
    parameters: {
      agentId: { type: 'string', required: true },
      runId: { type: 'string', required: true },
      runtime: { type: 'string', enum: ['local', 'cloud'] },
      cwd: { type: 'string' },
    },
    output: {
      schema: runOutcomeSchema,
      render: (_args, value) => [{ type: 'text', text: renderOutcome(value) }],
    },
    async execute(args, exec) {
      return backend.cancel({
        sessionId: sessionIdOf(exec),
        agentId: args.agentId,
        runId: args.runId,
        runtime: asRuntime(args.runtime),
        cwd: args.cwd,
      }, exec.signal)
    },
  }))

  register(defineTool({
    name: 'cursor_list_models',
    description: 'List Cursor models available to the configured API key.',
    parameters: {},
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          models: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string' },
                displayName: { type: 'string' },
                description: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: (value.models ?? []).map(model => `${model.id ?? ''} — ${model.displayName ?? ''}`).join('\n') || 'No models returned.',
      }],
    },
    async execute(_args, exec) {
      const models = await backend.listModels(exec.signal, sessionIdOf(exec))
      return { models }
    },
  }))

  register(defineTool({
    name: 'cursor_session_mcp',
    description:
      'Turn MCP on or off for this Harness session only, or restore the plugin default. Other sessions keep their own setting.',
    parameters: {
      mode: { type: 'string', required: true, enum: ['on', 'off', 'default'], description: 'on uses MCP for this session, off uses the local SDK, default follows the plugin setting.' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          sessionId: { type: 'string' },
          mode: { type: 'string' },
          useMcp: { type: 'boolean' },
        },
      },
      render: (_args, value) => [{
        type: 'text',
        text: `session ${text(value.sessionId) || '(none)'}: MCP ${value.useMcp ? 'on' : 'off'} (${text(value.mode) || 'default'})`,
      }],
    },
    execute(args, exec) {
      const sessionId = sessionIdOf(exec)
      if (!sessionId) throw new Error('cursor_session_mcp needs a Harness session.')
      if (!settings) throw new Error('Session MCP settings are unavailable.')
      const mode = parseMcpSwitch(args.mode)
      if (!mode) throw new Error('mode must be on, off, or default.')
      settings.setSessionMcp(sessionId, mode)
      const fallback = settings.defaultUseMcp(config.useMcp || config.runtime === 'mcp')
      return Promise.resolve({
        sessionId,
        mode,
        useMcp: settings.sessionUseMcp(sessionId, fallback),
      })
    },
  }))
}

function asRuntime(value: string | undefined): 'local' | 'cloud' | undefined {
  if (value === 'local' || value === 'cloud') return value
  return undefined
}

function sessionIdOf(exec: { agent?: { id?: string } }): string | undefined {
  const id = exec.agent?.id
  return typeof id === 'string' && id ? id : undefined
}

function renderOutcome(value: Record<string, unknown>): string {
  const lines = [
    `transport: ${text(value.transport)}`,
    `runtime: ${text(value.runtime)}`,
    `agentId: ${text(value.agentId)}`,
    `runId: ${text(value.runId) || '(none)'}`,
    `status: ${text(value.status)}`,
  ]
  if (text(value.cwd)) lines.push(`cwd: ${text(value.cwd)}`)
  if (text(value.repository)) lines.push(`repository: ${text(value.repository)}`)
  if (text(value.branch)) lines.push(`branch: ${text(value.branch)}`)
  if (text(value.prUrl)) lines.push(`pr: ${text(value.prUrl)}`)
  if (typeof value.durationMs === 'number' && value.durationMs) lines.push(`durationMs: ${value.durationMs}`)
  if (text(value.error)) lines.push(`error: ${text(value.error)}`)
  if (text(value.result)) lines.push('', text(value.result))
  return lines.join('\n')
}

function renderSummary(value: Record<string, unknown>): string {
  return [
    `agentId: ${text(value.agentId)}`,
    `name: ${text(value.name) || '(unnamed)'}`,
    `runtime: ${text(value.runtime)}`,
    `status: ${text(value.status) || '(unknown)'}`,
    text(value.cwd) ? `cwd: ${text(value.cwd)}` : '',
    text(value.repository) ? `repository: ${text(value.repository)}` : '',
    text(value.summary) ? `summary: ${text(value.summary)}` : '',
  ].filter(Boolean).join('\n')
}

function renderList(agents: Array<Record<string, unknown>> | undefined): string {
  if (!agents || agents.length === 0) return 'No Cursor agents found.'
  return agents.map(agent => `${text(agent.agentId)}  ${text(agent.runtime)}  ${text(agent.status) || 'unknown'}  ${text(agent.name)}`).join('\n')
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export type { ModelSummary }
