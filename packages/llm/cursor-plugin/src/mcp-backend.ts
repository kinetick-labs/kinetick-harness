import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import { getDefaultEnvironment, StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import type { Config } from './config.ts'
import { CursorAgentsError, errorMessage, throwIfAborted } from './errors.ts'
import { assertMcpHttpUrl } from './paths.ts'
import type {
  AgentBackend,
  AgentRunOutcome,
  AgentSummary,
  CancelRunInput,
  CreateAgentInput,
  GetAgentInput,
  ListAgentsInput,
  ModelSummary,
  SendAgentInput,
} from './types.ts'

const TOOL_ALIASES = {
  create: ['cursor_create_agent', 'create_agent'],
  send: ['cursor_send', 'cursor_create_run', 'create_run', 'send_followup'],
  get: ['cursor_get_agent', 'get_agent'],
  list: ['cursor_list_agents', 'list_agents'],
  cancel: ['cursor_cancel_run', 'cursor_cancel', 'cancel_run'],
  models: ['cursor_list_models', 'list_models'],
} as const

/** Independent Cursor agents reached through the plugin MCP server. */
export class McpAgentBackend implements AgentBackend {
  readonly transport = 'mcp' as const
  private readonly readConfig: () => Config
  private readonly apiKey: string | undefined
  private readonly resolveApiKey: (() => Promise<string | undefined> | string | undefined) | undefined
  private client: Client | undefined
  private toolNames = new Set<string>()
  private connecting: Promise<void> | undefined
  private connectedWith = ''

  constructor(
    config: Config,
    apiKey?: string,
    resolveApiKey?: () => Promise<string | undefined> | string | undefined,
    readConfig?: () => Config,
  ) {
    this.readConfig = readConfig ?? (() => config)
    this.apiKey = apiKey
    this.resolveApiKey = resolveApiKey
  }

  private get config(): Config {
    return this.readConfig()
  }

  private async currentApiKey(): Promise<string | undefined> {
    const resolved = this.resolveApiKey ? await this.resolveApiKey() : this.apiKey
    return resolved?.trim() || undefined
  }

  async create(input: CreateAgentInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    const payload = await this.call('create', {
      prompt: input.prompt,
      runtime: input.runtime ?? this.config.mcpRuntime,
      cwd: input.cwd,
      repository: input.repository ?? (this.config.cloudRepository || undefined),
      starting_ref: input.startingRef ?? this.config.cloudStartingRef,
      startingRef: input.startingRef ?? this.config.cloudStartingRef,
      model: input.model ?? this.config.model,
      name: input.name,
      auto_create_pr: input.autoCreatePr ?? this.config.autoCreatePr,
      autoCreatePr: input.autoCreatePr ?? this.config.autoCreatePr,
      wait: input.wait ?? this.config.waitForResult,
    }, signal)
    return asOutcome(payload, input.runtime ?? this.config.mcpRuntime)
  }

  async send(input: SendAgentInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    const payload = await this.call('send', {
      agent_id: input.agentId,
      agentId: input.agentId,
      prompt: input.prompt,
      runtime: input.runtime,
      cwd: input.cwd,
      model: input.model,
      wait: input.wait ?? this.config.waitForResult,
    }, signal)
    return asOutcome(payload, input.runtime ?? this.config.mcpRuntime)
  }

  async get(input: GetAgentInput, signal: AbortSignal): Promise<AgentSummary> {
    const payload = await this.call('get', {
      agent_id: input.agentId,
      agentId: input.agentId,
      runtime: input.runtime,
      cwd: input.cwd,
    }, signal)
    return asSummary(payload)
  }

  async list(input: ListAgentsInput, signal: AbortSignal): Promise<AgentSummary[]> {
    const payload = await this.call('list', {
      runtime: input.runtime ?? this.config.mcpRuntime,
      cwd: input.cwd,
      limit: input.limit,
    }, signal)
    const items = Array.isArray(payload) ? payload : asRecord(payload).agents ?? asRecord(payload).items
    if (!Array.isArray(items)) {
      throw new CursorAgentsError('MCP_BAD_RESULT', 'MCP list_agents did not return an agent list.')
    }
    return items.map(item => asSummary(item))
  }

  async cancel(input: CancelRunInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    const payload = await this.call('cancel', {
      agent_id: input.agentId,
      agentId: input.agentId,
      run_id: input.runId,
      runId: input.runId,
      runtime: input.runtime,
      cwd: input.cwd,
    }, signal)
    return asOutcome(payload, input.runtime ?? this.config.mcpRuntime)
  }

  async listModels(signal: AbortSignal): Promise<ModelSummary[]> {
    const payload = await this.call('models', {}, signal)
    const items = Array.isArray(payload) ? payload : asRecord(payload).models ?? asRecord(payload).items
    if (!Array.isArray(items)) {
      throw new CursorAgentsError('MCP_BAD_RESULT', 'MCP list_models did not return a model list.')
    }
    return items.map((item) => {
      const row = asRecord(item)
      return {
        id: stringField(row, 'id'),
        displayName: stringField(row, 'displayName') || stringField(row, 'display_name') || stringField(row, 'id'),
        description: stringField(row, 'description'),
      }
    })
  }

  async dispose(): Promise<void> {
    if (!this.client) return
    await this.client.close()
    this.client = undefined
    this.connectedWith = ''
    this.toolNames.clear()
  }

  private async call(
    kind: keyof typeof TOOL_ALIASES,
    args: Record<string, unknown>,
    signal: AbortSignal,
  ): Promise<unknown> {
    throwIfAborted(signal)
    await this.connect()
    const name = this.resolveTool(kind)
    const client = this.client
    if (!client) throw new CursorAgentsError('MCP_CONNECT_FAILED', 'MCP client is not connected.')
    const result = await client.callTool({
      name,
      arguments: compact(args),
    }, undefined, { signal })

    const toolResult = asToolResult(result)
    if (toolResult.isError) {
      throw new CursorAgentsError('MCP_TOOL_ERROR', readText(toolResult) || `MCP tool ${name} failed.`)
    }
    return parseToolResult(toolResult)
  }

  private resolveTool(kind: keyof typeof TOOL_ALIASES): string {
    for (const name of TOOL_ALIASES[kind]) {
      if (this.toolNames.has(name)) return name
    }
    throw new CursorAgentsError(
      'MCP_TOOL_MISSING',
      `The MCP server does not expose a ${kind} tool. Expected one of: ${TOOL_ALIASES[kind].join(', ')}.`,
    )
  }

  private async connect(): Promise<void> {
    const fingerprint = await this.connectionFingerprint()
    if (this.client && this.connectedWith === fingerprint) return
    if (this.client) await this.dispose()
    if (this.connecting) return this.connecting
    this.connecting = this.open(fingerprint)
    try {
      await this.connecting
    } finally {
      this.connecting = undefined
    }
  }

  private async connectionFingerprint(): Promise<string> {
    return [
      this.config.mcpTransport,
      this.config.mcpUrl,
      this.config.mcpCommand,
      this.config.mcpArgs.join(' '),
      this.config.mcpRuntime,
      this.config.model,
      this.config.apiKeyEnv,
      await this.currentApiKey() ?? '',
    ].join('\0')
  }

  private async open(fingerprint: string): Promise<void> {
    const client = new Client({ name: 'kh-cursor-plugin', version: '0.1.0' })
    const transport = this.config.mcpTransport === 'streamable-http' || this.config.mcpUrl
      ? this.httpTransport()
      : await this.stdioTransport()

    try {
      await client.connect(transport as Transport)
      const listed = await client.listTools()
      this.toolNames = new Set(listed.tools.map(tool => tool.name))
      this.client = client
      this.connectedWith = fingerprint
    } catch (error) {
      await client.close().catch(() => undefined)
      throw new CursorAgentsError('MCP_CONNECT_FAILED', errorMessage(error))
    }
  }

  private async stdioTransport(): Promise<StdioClientTransport> {
    const command = this.config.mcpCommand.trim() || process.execPath
    const args = this.config.mcpCommand.trim()
      ? this.config.mcpArgs
      : [bundledMcpServerPath(), ...this.config.mcpArgs]

    const env: Record<string, string> = {
      ...getDefaultEnvironment(),
      CURSOR_MCP_RUNTIME: this.config.mcpRuntime,
      CURSOR_MCP_MODEL: this.config.model,
      CURSOR_MCP_REPOSITORY: this.config.cloudRepository,
      CURSOR_MCP_STARTING_REF: this.config.cloudStartingRef,
    }
    const apiKey = await this.currentApiKey()
    if (apiKey) env[this.config.apiKeyEnv] = apiKey

    return new StdioClientTransport({
      command,
      args,
      env,
      stderr: 'inherit',
    })
  }

  private httpTransport(): StreamableHTTPClientTransport {
    if (!this.config.mcpUrl.trim()) {
      throw new CursorAgentsError('INVALID_MCP_URL', 'mcpUrl is required for streamable-http MCP.')
    }
    const url = assertMcpHttpUrl(this.config.mcpUrl.trim())
    const headers = { ...this.config.mcpHeaders }
    return new StreamableHTTPClientTransport(url, {
      requestInit: { headers },
    })
  }
}

function bundledMcpServerPath(): string {
  const here = dirname(fileURLToPath(import.meta.url))
  return join(here, 'mcp-server.js')
}

function compact(args: Record<string, unknown>): Record<string, unknown> {
  const next: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(args)) {
    if (value !== undefined && value !== '') next[key] = value
  }
  return next
}

interface McpToolResult {
  isError?: boolean | undefined
  content?: Array<{ type: string; text?: string }> | undefined
  structuredContent?: unknown
}

function asToolResult(result: unknown): McpToolResult {
  if (!result || typeof result !== 'object') return {}
  const row = result as Record<string, unknown>
  return {
    isError: row.isError === true,
    content: Array.isArray(row.content) ? row.content as Array<{ type: string; text?: string }> : undefined,
    structuredContent: row.structuredContent,
  }
}

function readText(result: McpToolResult): string {
  return (result.content ?? [])
    .filter(block => block.type === 'text' && block.text)
    .map(block => block.text)
    .join('\n')
}

function parseToolResult(result: McpToolResult): unknown {
  if (result.structuredContent !== undefined) return result.structuredContent
  const text = readText(result).trim()
  if (!text) return {}
  try {
    const parsed: unknown = JSON.parse(text)
    return parsed
  } catch (_error) {
    return { result: text, status: 'finished' }
  }
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return {}
}

function stringField(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  return typeof value === 'string' ? value : ''
}

function numberField(row: Record<string, unknown>, key: string): number {
  const value = row[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function asOutcome(value: unknown, fallbackRuntime: 'local' | 'cloud'): AgentRunOutcome {
  const row = asRecord(value)
  const runtime = row.runtime === 'local' || row.runtime === 'cloud' ? row.runtime : fallbackRuntime
  return {
    transport: 'mcp',
    runtime,
    agentId: stringField(row, 'agentId') || stringField(row, 'agent_id'),
    runId: stringField(row, 'runId') || stringField(row, 'run_id'),
    status: stringField(row, 'status') || 'finished',
    result: stringField(row, 'result') || stringField(row, 'text'),
    cwd: stringField(row, 'cwd'),
    repository: stringField(row, 'repository'),
    branch: stringField(row, 'branch'),
    prUrl: stringField(row, 'prUrl') || stringField(row, 'pr_url'),
    durationMs: numberField(row, 'durationMs') || numberField(row, 'duration_ms'),
    error: stringField(row, 'error'),
  }
}

function asSummary(value: unknown): AgentSummary {
  const row = asRecord(value)
  const runtime = row.runtime === 'local' ? 'local' : 'cloud'
  return {
    agentId: stringField(row, 'agentId') || stringField(row, 'agent_id'),
    name: stringField(row, 'name'),
    runtime,
    summary: stringField(row, 'summary'),
    status: stringField(row, 'status'),
    cwd: stringField(row, 'cwd'),
    repository: stringField(row, 'repository'),
  }
}
