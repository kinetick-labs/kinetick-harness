/** Where an independent Cursor agent runs. */
export type AgentRuntime = 'local' | 'cloud'

/** Agent path selected by plugin config. */
export type PluginRuntime = 'local' | 'mcp'

/** MCP transport selected by plugin config. */
export type McpTransportKind = 'stdio' | 'streamable-http'

/** Listed Cursor agent. */
export interface AgentSummary {
  agentId: string
  name: string
  runtime: AgentRuntime
  summary: string
  status: string
  cwd: string
  repository: string
}

/** Result of creating, sending, or cancelling a Cursor agent run. */
export interface AgentRunOutcome {
  transport: 'sdk' | 'mcp'
  runtime: AgentRuntime
  agentId: string
  runId: string
  status: string
  result: string
  cwd: string
  repository: string
  branch: string
  prUrl: string
  durationMs: number
  error: string
}

/** Cursor model offered to independent agents. */
export interface ModelSummary {
  id: string
  displayName: string
  description: string
}

/** Input for creating an independent Cursor agent. */
export interface CreateAgentInput {
  sessionId?: string | undefined
  prompt?: string | undefined
  runtime?: AgentRuntime | undefined
  cwd?: string | undefined
  repository?: string | undefined
  startingRef?: string | undefined
  model?: string | undefined
  name?: string | undefined
  autoCreatePr?: boolean | undefined
  wait?: boolean | undefined
}

/** Input for sending a follow-up to an independent Cursor agent. */
export interface SendAgentInput {
  sessionId?: string | undefined
  agentId: string
  prompt: string
  runtime?: AgentRuntime | undefined
  cwd?: string | undefined
  model?: string | undefined
  wait?: boolean | undefined
}

/** Input for reading one independent Cursor agent. */
export interface GetAgentInput {
  sessionId?: string | undefined
  agentId: string
  runtime?: AgentRuntime | undefined
  cwd?: string | undefined
}

/** Input for listing independent Cursor agents. */
export interface ListAgentsInput {
  sessionId?: string | undefined
  runtime?: AgentRuntime | undefined
  cwd?: string | undefined
  limit?: number | undefined
}

/** Input for cancelling one Cursor agent run. */
export interface CancelRunInput {
  sessionId?: string | undefined
  agentId: string
  runId: string
  runtime?: AgentRuntime | undefined
  cwd?: string | undefined
}

/** Backend that creates and drives independent Cursor agents. */
export interface AgentBackend {
  readonly transport: 'sdk' | 'mcp'
  create(input: CreateAgentInput, signal: AbortSignal): Promise<AgentRunOutcome>
  send(input: SendAgentInput, signal: AbortSignal): Promise<AgentRunOutcome>
  get(input: GetAgentInput, signal: AbortSignal): Promise<AgentSummary>
  list(input: ListAgentsInput, signal: AbortSignal): Promise<AgentSummary[]>
  cancel(input: CancelRunInput, signal: AbortSignal): Promise<AgentRunOutcome>
  listModels(signal: AbortSignal, sessionId?: string): Promise<ModelSummary[]>
  dispose(): Promise<void>
}
