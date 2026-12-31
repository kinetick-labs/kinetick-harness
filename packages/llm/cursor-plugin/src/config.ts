import Schema from '@deepseek-ai/schemastery'
import type { McpTransportKind, PluginRuntime } from './types.ts'

/** Validated plugin configuration loaded from the Cursor plugin row. */
export interface Config {
  /** `local` uses the Cursor SDK. `mcp` makes MCP the default agent path. */
  runtime: PluginRuntime
  /** Create independent Cursor agents through MCP by default. */
  useMcp: boolean
  /** Register Cursor as a Harness model provider. */
  provider: boolean
  /** Provider route name shown in model selection. */
  providerId: string
  /** Credential reference for the Cursor API key. */
  apiKeyEnv: string
  /** Default Cursor model id. */
  model: string
  /** Context capacity in tokens when the selected model does not publish a context size. */
  contextWindow: number
  /** Milliseconds between Cursor model-list refreshes. Zero disables the automatic refresh. */
  modelsMaxAgeMs: number
  /** Workspace root. Empty uses the process working directory. */
  cwd: string
  /** Allow a session directory outside the workspace root. */
  allowCwdOutsideWorkspace: boolean
  /** Request the Cursor SDK local sandbox when this environment supports it. */
  sandbox: boolean
  /** Wait for a run to finish before returning. */
  waitForResult: boolean
  /** Tool timeout budget in milliseconds. */
  timeoutMs: number
  /** Default HTTPS repository for cloud agents. */
  cloudRepository: string
  /** Default branch or commit for cloud agents. */
  cloudStartingRef: string
  /** Ask cloud agents to open a pull request. */
  autoCreatePr: boolean
  /** `stdio` or `streamable-http` MCP transport. */
  mcpTransport: McpTransportKind
  /** Custom stdio MCP command. Empty uses the bundled server. */
  mcpCommand: string
  /** Arguments for the custom stdio MCP command. */
  mcpArgs: string[]
  /** Remote MCP endpoint used when MCP is on. */
  mcpUrl: string
  /** Headers sent to the remote MCP endpoint. */
  mcpHeaders: Record<string, string>
  /** Runtime the bundled MCP server uses. */
  mcpRuntime: 'local' | 'cloud'
}

export const Config = Schema.object({
  runtime: Schema.union(['local', 'mcp'] as const).default('local').description('local uses the Cursor SDK. mcp makes MCP the default agent path.').volatile(),
  useMcp: Schema.boolean().default(false).description('Create independent Cursor agents through MCP by default.').volatile(),
  provider: Schema.boolean().default(true),
  providerId: Schema.string().default('cursor'),
  apiKeyEnv: Schema.string().role('credential-ref').default('CURSOR_API_KEY').description('Credential reference for the Cursor API key.').volatile(),
  model: Schema.string().default('composer-2.5').description('Default Cursor model id.').volatile(),
  contextWindow: Schema.number().default(200_000).description('Context capacity in tokens advertised when the selected Cursor model does not publish a context size.').volatile(),
  modelsMaxAgeMs: Schema.number().default(600_000).description('How often the Cursor model list is fetched again, in milliseconds. Zero disables the automatic refresh.').volatile(),
  cwd: Schema.string().default(''),
  allowCwdOutsideWorkspace: Schema.boolean().default(false),
  sandbox: Schema.boolean().default(false).description('Enable the Cursor SDK local sandbox when this environment supports it.').volatile(),
  waitForResult: Schema.boolean().default(true),
  timeoutMs: Schema.number().default(600_000),
  cloudRepository: Schema.string().default('').description('Default HTTPS repository for cloud agents.').volatile(),
  cloudStartingRef: Schema.string().default('main'),
  autoCreatePr: Schema.boolean().default(false),
  mcpTransport: Schema.union(['stdio', 'streamable-http'] as const).default('stdio').description('stdio or streamable-http MCP transport.').volatile(),
  mcpCommand: Schema.string().default(''),
  mcpArgs: Schema.array(Schema.string()).default([]),
  mcpUrl: Schema.string().default('').description('Remote MCP endpoint used when MCP is on.').volatile(),
  mcpHeaders: Schema.dict(Schema.string()).default({}),
  mcpRuntime: Schema.union(['local', 'cloud'] as const).default('cloud').description('Runtime the bundled MCP server uses.').volatile(),
})

/**
 * Whether independent Cursor agents use MCP.
 * @param config - current plugin configuration.
 * @returns true when MCP is the default agent path.
 */
export function usesMcp(config: Config): boolean {
  return config.useMcp || config.runtime === 'mcp'
}

/**
 * Runtime used when a create call does not name one.
 * @param config - current plugin configuration.
 * @returns `cloud` when MCP is on, otherwise `local`.
 */
export function defaultCreateRuntime(config: Config): 'local' | 'cloud' {
  return usesMcp(config) ? 'cloud' : 'local'
}

/**
 * Copy configuration with the MCP default and the matching runtime.
 * @param config - configuration to copy.
 * @param useMcp - whether MCP is the default agent path.
 * @returns the copied configuration.
 */
export function withMcpDefault(config: Config, useMcp: boolean): Config {
  const runtime: PluginRuntime = useMcp ? 'mcp' : 'local'
  return Object.assign({}, config, { useMcp, runtime })
}
