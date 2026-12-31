#!/usr/bin/env node
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js'
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js'
import { z } from 'zod'
import { Config as ConfigSchema, type Config } from './config.ts'
import { snapshotConfig } from './live.ts'
import { errorMessage } from './errors.ts'
import { resolveWorkspaceRoot } from './paths.ts'
import { SdkAgentBackend } from './sdk-backend.ts'
import { liveCursorSdk } from './sdk-port.ts'
import type { AgentRuntime } from './types.ts'

/**
 * Build the MCP server that exposes Cursor agent tools.
 * @param backend - SDK backend that runs the agents.
 * @param defaultRuntime - runtime used when a tool call omits one.
 * @returns the MCP server.
 */
export function createCursorAgentsMcpServer(backend: SdkAgentBackend, defaultRuntime: AgentRuntime): McpServer {
  const server = new McpServer({
    name: 'kh-cursor-plugin',
    version: '0.1.0',
  })

  server.registerTool('cursor_create_agent', {
    description: 'Create a Cursor agent. Cloud runtime is the default so this MCP server can run agents off the caller machine.',
    inputSchema: {
      prompt: z.string().optional(),
      runtime: z.enum(['local', 'cloud']).optional(),
      cwd: z.string().optional(),
      repository: z.string().optional(),
      startingRef: z.string().optional(),
      starting_ref: z.string().optional(),
      model: z.string().optional(),
      name: z.string().optional(),
      autoCreatePr: z.boolean().optional(),
      auto_create_pr: z.boolean().optional(),
      wait: z.boolean().optional(),
    },
  }, async args => jsonResult(await backend.create({
    prompt: args.prompt,
    runtime: args.runtime ?? defaultRuntime,
    cwd: args.cwd,
    repository: args.repository,
    startingRef: args.startingRef ?? args.starting_ref,
    model: args.model,
    name: args.name,
    autoCreatePr: args.autoCreatePr ?? args.auto_create_pr,
    wait: args.wait,
  }, new AbortController().signal)))

  server.registerTool('cursor_send', {
    description: 'Send a follow-up prompt to a Cursor agent.',
    inputSchema: {
      agentId: z.string().optional(),
      agent_id: z.string().optional(),
      prompt: z.string(),
      runtime: z.enum(['local', 'cloud']).optional(),
      cwd: z.string().optional(),
      model: z.string().optional(),
      wait: z.boolean().optional(),
    },
  }, async args => jsonResult(await backend.send({
    agentId: requiredId(args.agentId ?? args.agent_id, 'agentId'),
    prompt: args.prompt,
    runtime: args.runtime,
    cwd: args.cwd,
    model: args.model,
    wait: args.wait,
  }, new AbortController().signal)))

  server.registerTool('cursor_get_agent', {
    description: 'Read metadata for one Cursor agent.',
    inputSchema: {
      agentId: z.string().optional(),
      agent_id: z.string().optional(),
      runtime: z.enum(['local', 'cloud']).optional(),
      cwd: z.string().optional(),
    },
  }, async args => jsonResult(await backend.get({
    agentId: requiredId(args.agentId ?? args.agent_id, 'agentId'),
    runtime: args.runtime,
    cwd: args.cwd,
  }, new AbortController().signal)))

  server.registerTool('cursor_list_agents', {
    description: 'List Cursor agents.',
    inputSchema: {
      runtime: z.enum(['local', 'cloud']).optional(),
      cwd: z.string().optional(),
      limit: z.number().int().positive().optional(),
    },
  }, async args => jsonResult({
    agents: await backend.list({
      runtime: args.runtime ?? defaultRuntime,
      cwd: args.cwd,
      limit: args.limit,
    }, new AbortController().signal),
  }))

  server.registerTool('cursor_cancel_run', {
    description: 'Cancel a Cursor agent run.',
    inputSchema: {
      agentId: z.string().optional(),
      agent_id: z.string().optional(),
      runId: z.string().optional(),
      run_id: z.string().optional(),
      runtime: z.enum(['local', 'cloud']).optional(),
      cwd: z.string().optional(),
    },
  }, async args => jsonResult(await backend.cancel({
    agentId: requiredId(args.agentId ?? args.agent_id, 'agentId'),
    runId: requiredId(args.runId ?? args.run_id, 'runId'),
    runtime: args.runtime,
    cwd: args.cwd,
  }, new AbortController().signal)))

  server.registerTool('cursor_list_models', {
    description: 'List Cursor models available to this API key.',
    inputSchema: {},
  }, async () => jsonResult({
    models: await backend.listModels(new AbortController().signal),
  }))

  return server
}

/**
 * Build MCP server configuration from environment variables.
 * @param env - environment to read. Defaults to `process.env`.
 * @returns plugin configuration with MCP enabled.
 */
export function mcpConfigFromEnv(env: NodeJS.ProcessEnv = process.env): Config {
  return Object.assign({}, snapshotConfig(ConfigSchema({})), {
    runtime: 'mcp',
    useMcp: true,
    apiKeyEnv: env.CURSOR_API_KEY_ENV?.trim() || 'CURSOR_API_KEY',
    model: env.CURSOR_MCP_MODEL?.trim() || 'composer-2.5',
    cwd: env.CURSOR_MCP_CWD?.trim() || '',
    cloudRepository: env.CURSOR_MCP_REPOSITORY?.trim() || '',
    cloudStartingRef: env.CURSOR_MCP_STARTING_REF?.trim() || 'main',
    autoCreatePr: env.CURSOR_MCP_AUTO_CREATE_PR === '1',
    mcpRuntime: env.CURSOR_MCP_RUNTIME === 'local' ? 'local' : 'cloud',
    sandbox: env.CURSOR_MCP_SANDBOX !== '0',
    waitForResult: env.CURSOR_MCP_WAIT !== '0',
  })
}

/**
 * Start the bundled MCP server on stdio or HTTP.
 * @param env - environment to read. Defaults to `process.env`.
 */
export async function startCursorAgentsMcpServer(env: NodeJS.ProcessEnv = process.env): Promise<void> {
  const config = mcpConfigFromEnv(env)
  const workspaceRoot = resolveWorkspaceRoot(config.cwd)
  const apiKey = env[config.apiKeyEnv]?.trim()
  const defaultRuntime: AgentRuntime = config.mcpRuntime
  const backend = new SdkAgentBackend({
    config,
    workspaceRoot,
    apiKey,
    sdk: liveCursorSdk,
    forceRuntime: defaultRuntime,
  })

  const shutdown = async () => {
    await backend.dispose()
  }
  process.once('SIGINT', () => {
    void shutdown().finally(() => process.exit(0))
  })
  process.once('SIGTERM', () => {
    void shutdown().finally(() => process.exit(0))
  })

  if ((env.CURSOR_MCP_TRANSPORT ?? 'stdio') === 'http') {
    await startHttpServer(backend, defaultRuntime, env)
    return
  }

  const server = createCursorAgentsMcpServer(backend, defaultRuntime)
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

async function startHttpServer(
  backend: SdkAgentBackend,
  defaultRuntime: AgentRuntime,
  env: NodeJS.ProcessEnv,
): Promise<void> {
  const host = env.CURSOR_MCP_HOST?.trim() || '127.0.0.1'
  const port = Number(env.CURSOR_MCP_PORT ?? '8787')
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('CURSOR_MCP_PORT must be a positive integer.')
  }

  const listener = await listenCursorAgentsMcpHttp(backend, defaultRuntime, host, port)
  process.stderr.write(`kh-cursor-plugin MCP listening on ${listener.url}\n`)
}

/**
 * Listen for streamable HTTP MCP requests.
 * @param backend - SDK backend that runs the agents.
 * @param defaultRuntime - runtime used when a tool call omits one.
 * @param host - bind address.
 * @param port - bind port.
 * @returns the listening URL and a closer.
 */
export async function listenCursorAgentsMcpHttp(
  backend: SdkAgentBackend,
  defaultRuntime: AgentRuntime,
  host: string,
  port: number,
): Promise<{ url: string; close: () => Promise<void> }> {
  const transports = new Map<string, StreamableHTTPServerTransport>()
  const httpServer = createServer((req, res) => {
    const url = req.url ?? '/'
    if (url !== '/mcp' && !url.startsWith('/mcp?')) {
      res.statusCode = 404
      res.end('Not found')
      return
    }
    void handleMcpHttpRequest(req, res, backend, defaultRuntime, transports)
  })

  await new Promise<void>((resolve, reject) => {
    httpServer.once('error', reject)
    httpServer.listen(port, host, () => { resolve() })
  })

  const address = httpServer.address()
  const boundPort = typeof address === 'object' && address ? address.port : port
  return {
    url: `http://${host}:${boundPort}/mcp`,
    close: () => new Promise((resolve, reject) => {
      httpServer.close((error) => {
        if (error) reject(error)
        else resolve()
      })
    }),
  }
}

async function handleMcpHttpRequest(
  req: import('node:http').IncomingMessage,
  res: import('node:http').ServerResponse,
  backend: SdkAgentBackend,
  defaultRuntime: AgentRuntime,
  transports: Map<string, StreamableHTTPServerTransport>,
): Promise<void> {
  try {
    const sessionHeader = req.headers['mcp-session-id']
    const sessionId = Array.isArray(sessionHeader) ? sessionHeader[0] : sessionHeader
    const existing = sessionId ? transports.get(sessionId) : undefined
    if (existing) {
      await existing.handleRequest(req, res)
      return
    }

    if (req.method !== 'POST') {
      res.statusCode = 400
      res.end('Missing MCP session')
      return
    }

    const body = await readJsonBody(req)
    if (!isInitializeRequest(body)) {
      res.statusCode = 400
      res.end('MCP session required')
      return
    }

    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (id) => {
        transports.set(id, transport)
      },
    })
    transport.onclose = () => {
      const id = transport.sessionId
      if (id) transports.delete(id)
    }
    const server = createCursorAgentsMcpServer(backend, defaultRuntime)
    await server.connect(transport as Transport)
    await transport.handleRequest(req, res, body)
  } catch (error) {
    if (!res.headersSent) {
      res.statusCode = 500
      res.end(errorMessage(error))
    }
  }
}

async function readJsonBody(req: import('node:http').IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  for await (const chunk of req as AsyncIterable<Uint8Array | string>) chunks.push(Buffer.from(chunk))
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return undefined
  const parsed: unknown = JSON.parse(raw)
  return parsed
}

function jsonResult(value: unknown) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(value) }],
  }
}

function requiredId(value: string | undefined, label: string): string {
  if (value?.trim()) return value.trim()
  throw new Error(`${label} is required.`)
}

function isDirectRun(): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  return import.meta.url === pathToFileURL(entry).href
}

if (isDirectRun()) {
  startCursorAgentsMcpServer().catch((error: unknown) => {
    process.stderr.write(`${errorMessage(error)}\n`)
    process.exit(1)
  })
}
