import type { Config } from './config.ts'
import { defaultCreateRuntime, usesMcp, withMcpDefault } from './config.ts'
import type { McpAgentBackend } from './mcp-backend.ts'
import type { SdkAgentBackend } from './sdk-backend.ts'
import type { SessionSettingsStore } from './session-settings.ts'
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

/** Routes independent Cursor agent calls to the local SDK, cloud SDK, or MCP backend. */
export class AgentRouter implements AgentBackend {
  readonly transport = 'sdk' as const
  private readonly readConfig: () => Config
  private readonly local: SdkAgentBackend
  private readonly cloudSdk: SdkAgentBackend
  private readonly mcp: McpAgentBackend | undefined
  private readonly settings: SessionSettingsStore | undefined

  constructor(options: {
    config: Config
    readConfig?: () => Config
    local: SdkAgentBackend
    cloudSdk: SdkAgentBackend
    mcp?: McpAgentBackend
    settings?: SessionSettingsStore
  }) {
    this.readConfig = options.readConfig ?? (() => options.config)
    this.local = options.local
    this.cloudSdk = options.cloudSdk
    this.mcp = options.mcp
    this.settings = options.settings
  }

  create(input: CreateAgentInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    const config = this.configFor(input.sessionId)
    const runtime = input.runtime ?? defaultCreateRuntime(config)
    return this.backendFor(runtime, config).create({
      ...input,
      runtime,
      model: input.model ?? this.defaultModel(config),
    }, signal)
  }

  send(input: SendAgentInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    const config = this.configFor(input.sessionId)
    return this.backendFor(this.runtimeForAgent(input.agentId, input.runtime), config).send({
      ...input,
      model: input.model ?? this.defaultModel(config),
    }, signal)
  }

  get(input: GetAgentInput, signal: AbortSignal): Promise<AgentSummary> {
    return this.backendFor(this.runtimeForAgent(input.agentId, input.runtime), this.configFor(input.sessionId)).get(input, signal)
  }

  list(input: ListAgentsInput, signal: AbortSignal): Promise<AgentSummary[]> {
    const config = this.configFor(input.sessionId)
    const runtime = input.runtime ?? defaultCreateRuntime(config)
    return this.backendFor(runtime, config).list({ ...input, runtime }, signal)
  }

  cancel(input: CancelRunInput, signal: AbortSignal): Promise<AgentRunOutcome> {
    return this.backendFor(this.runtimeForAgent(input.agentId, input.runtime), this.configFor(input.sessionId)).cancel(input, signal)
  }

  listModels(signal: AbortSignal, sessionId?: string): Promise<ModelSummary[]> {
    const config = this.configFor(sessionId)
    if (usesMcp(config) && this.mcp) return this.mcp.listModels(signal)
    return this.local.listModels(signal)
  }

  /**
   * Whether MCP is enabled for one session.
   * @param sessionId - session whose override is read. Omission uses the plugin default.
   * @returns true when the session uses MCP.
   */
  mcpEnabled(sessionId?: string): boolean {
    return usesMcp(this.configFor(sessionId))
  }

  async dispose(): Promise<void> {
    await this.local.dispose()
    await this.cloudSdk.dispose()
    await this.mcp?.dispose()
  }

  private configFor(sessionId?: string): Config {
    const config = this.readConfig()
    const fallback = this.settings?.defaultUseMcp(usesMcp(config)) ?? usesMcp(config)
    const enabled = this.settings?.sessionUseMcp(sessionId, fallback) ?? fallback
    return withMcpDefault(config, enabled)
  }

  private defaultModel(config: Config): string {
    return this.settings?.defaultModel(config.model) ?? config.model
  }

  private backendFor(runtime: AgentRuntime, config: Config): AgentBackend {
    if (runtime === 'local') return this.local
    if (usesMcp(config) && this.mcp) return this.mcp
    return this.cloudSdk
  }

  private runtimeForAgent(agentId: string, requested?: AgentRuntime): AgentRuntime {
    if (requested) return requested
    if (agentId.startsWith('bc-')) return 'cloud'
    return 'local'
  }
}
