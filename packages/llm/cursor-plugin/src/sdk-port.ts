import {
  Agent,
  Cursor,
  type AgentOptions,
  type GetAgentOptions,
  type GetRunOptions,
  type ListAgentsOptions,
  type ListResult,
  type SDKAgent,
  type SDKAgentInfo,
  type SDKModel,
} from '@cursor/sdk'

/** Cursor SDK operations used by the plugin. */
export interface CursorSdkPort {
  create(options: AgentOptions): Promise<SDKAgent>
  resume(agentId: string, options?: Partial<AgentOptions>): Promise<SDKAgent>
  list(options?: ListAgentsOptions): Promise<ListResult<SDKAgentInfo>>
  get(agentId: string, options?: GetAgentOptions): Promise<SDKAgentInfo>
  cancelRun(runId: string, options?: GetRunOptions): Promise<void>
  listModels(apiKey?: string): Promise<SDKModel[]>
}

/** Live Cursor SDK binding. */
export const liveCursorSdk: CursorSdkPort = {
  create: options => Agent.create(options),
  resume: (agentId, options) => Agent.resume(agentId, options),
  list: options => Agent.list(options),
  get: (agentId, options) => Agent.get(agentId, options),
  cancelRun: (runId, options) => Agent.cancelRun(runId, options),
  listModels: async (apiKey) => {
    const listed = await Cursor.models.list(apiKey ? { apiKey } : undefined)
    return Array.isArray(listed) ? listed : []
  },
}
