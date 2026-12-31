import Schema from '@deepseek-ai/schemastery'
import type { McpTransportKind, PluginRuntime } from './types.ts'

export interface Config {
  runtime: PluginRuntime
  useMcp: boolean
  provider: boolean
  providerId: string
  apiKeyEnv: string
  model: string
  contextWindow: number
  cwd: string
  allowCwdOutsideWorkspace: boolean
  sandbox: boolean
  waitForResult: boolean
  timeoutMs: number
  cloudRepository: string
  cloudStartingRef: string
  autoCreatePr: boolean
  mcpTransport: McpTransportKind
  mcpCommand: string
  mcpArgs: string[]
  mcpUrl: string
  mcpHeaders: Record<string, string>
  mcpRuntime: 'local' | 'cloud'
}

export const Config = Schema.object({
  runtime: Schema.union(['local', 'mcp'] as const).default('local').description('local uses the Cursor SDK. mcp makes MCP the default agent path.').volatile(),
  useMcp: Schema.boolean().default(false).description('Create independent Cursor agents through MCP by default.').volatile(),
  provider: Schema.boolean().default(true),
  providerId: Schema.string().default('cursor'),
  apiKeyEnv: Schema.string().role('credential-ref').default('CURSOR_API_KEY').description('Credential reference for the Cursor API key.').volatile(),
  model: Schema.string().default('composer-2.5').description('Default Cursor model id.').volatile(),
  contextWindow: Schema.number().default(200_000).description('Context capacity in tokens advertised for every Cursor model. Compaction uses this value because the Cursor model list does not publish a window.').volatile(),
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

export function usesMcp(config: Config): boolean {
  return config.useMcp || config.runtime === 'mcp'
}

export function defaultCreateRuntime(config: Config): 'local' | 'cloud' {
  return usesMcp(config) ? 'cloud' : 'local'
}

export function withMcpDefault(config: Config, useMcp: boolean): Config {
  const runtime: PluginRuntime = useMcp ? 'mcp' : 'local'
  return Object.assign({}, config, { useMcp, runtime })
}
