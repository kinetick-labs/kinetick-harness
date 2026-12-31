import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Context } from '@deepseek-ai/cordis'
import { usesMcp, type Config } from './config.ts'
import { clearStoredCredential, writeStoredCredential } from './credentials-file.ts'
import { resolveApiKey } from './credentials.ts'
import { CursorModelCatalog, namedParameter } from './catalog.ts'
import { parseMcpSwitch, type SessionSettingsStore, type StoredModelChoices } from './session-settings.ts'

/** HTTP prefix for the Cursor plugin settings and session routes. */
export const HTTP_PREFIX = '/kh-cursor-plugin'

interface CredentialWriter {
  set?(ref: string, value: string): Promise<void> | void
  unset?(ref: string): Promise<void> | void
}

interface SettingsWriter {
  update?(ns: string, patch: object): Promise<void> | void
}

/**
 * Register the plugin HTTP routes when the web server is present.
 * @param options - settings, catalog, and credential accessors used by the routes.
 * @returns the route disposer, or undefined when no web server is mounted.
 */
export function registerPluginHttp(options: {
  ctx: Context
  settings: SessionSettingsStore
  live: () => Config
  settingsNs: () => string
  keyRef: () => string
  listModels: () => Promise<Array<{ id: string; name: string }>>
  catalog: CursorModelCatalog
  defaultModel: () => string
}): (() => void) | undefined {
  const webServer = options.ctx.reflect.get('webServer', false) as {
    register?(route: {
      kind: 'prefix'
      path: string
      handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>
    }): () => void
  } | undefined
  if (!webServer?.register) return undefined

  return webServer.register({
    kind: 'prefix',
    path: HTTP_PREFIX,
    handler: (req, res) => handlePluginRequest(req, res, options),
  })
}

async function handlePluginRequest(
  req: IncomingMessage,
  res: ServerResponse,
  options: {
    ctx: Context
    settings: SessionSettingsStore
    live: () => Config
    settingsNs: () => string
    keyRef: () => string
    listModels: () => Promise<Array<{ id: string; name: string }>>
    catalog: CursorModelCatalog
    defaultModel: () => string
  },
): Promise<void> {
  try {
    const url = new URL(req.url ?? '/', 'http://kh-cursor-plugin.local')
    const path = url.pathname.replace(/\/+$/, '') || '/'
    const method = req.method ?? 'GET'

    if (method !== 'GET' && method !== 'HEAD' && !sameOriginWrite(req)) {
      send(res, 403, { error: 'Cross-site writes are refused.' })
      return
    }

    if (path === `${HTTP_PREFIX}/config` && method === 'GET') {
      send(res, 200, await configView(options))
      return
    }

    if (path === `${HTTP_PREFIX}/config` && method === 'POST') {
      const body = await readJson(req)
      await saveConfig(options, body)
      send(res, 200, await configView(options))
      return
    }

    if (path === `${HTTP_PREFIX}/key` && method === 'POST') {
      const body = asRecord(await readJson(req))
      if (body.clear === true) {
        await clearKey(options)
      } else if (typeof body.value === 'string') {
        await saveKey(options, body.value)
      } else {
        send(res, 400, { error: 'Send an API key, or clear: true.' })
        return
      }
      send(res, 200, await configView(options))
      return
    }

    if (path === `${HTTP_PREFIX}/session` && method === 'GET') {
      const sessionId = url.searchParams.get('id')?.trim()
      if (!sessionId) {
        send(res, 400, { error: 'Session id is required.' })
        return
      }
      send(res, 200, sessionView(options, sessionId))
      return
    }

    if (path === `${HTTP_PREFIX}/model-options` && method === 'GET') {
      const sessionId = url.searchParams.get('sessionId')?.trim() || undefined
      const model = url.searchParams.get('model')?.trim() || ''
      if (!model) {
        send(res, 400, { error: 'model is required.' })
        return
      }
      send(res, 200, await modelOptionsView(options, sessionId, model))
      return
    }

    if (path === `${HTTP_PREFIX}/model-options` && method === 'POST') {
      const body = asRecord(await readJson(req))
      const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
      const model = typeof body.model === 'string' ? body.model.trim() : ''
      if (!sessionId || !model) {
        send(res, 400, { error: 'sessionId and model are required.' })
        return
      }
      const patch: StoredModelChoices = {}
      if (typeof body.context === 'string') patch.context = body.context
      if (typeof body.fast === 'string') patch.fast = body.fast
      await saveModelChoices(options, sessionId, model, patch)
      send(res, 200, await modelOptionsView(options, sessionId, model))
      return
    }

    if (path === `${HTTP_PREFIX}/session` && method === 'POST') {
      const body = asRecord(await readJson(req))
      const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : ''
      const mode = parseMcpSwitch(typeof body.mode === 'string' ? body.mode : undefined)
      if (!sessionId || !mode) {
        send(res, 400, { error: 'sessionId and mode on|off|default are required.' })
        return
      }
      options.settings.setSessionMcp(sessionId, mode)
      send(res, 200, sessionView(options, sessionId))
      return
    }

    send(res, 404, { error: 'Not found' })
  } catch (error) {
    send(res, 400, { error: error instanceof Error ? error.message : String(error) })
  }
}

async function configView(options: {
  ctx: Context
  settings: SessionSettingsStore
  live: () => Config
  keyRef: () => string
  listModels: () => Promise<Array<{ id: string; name: string }>>
}): Promise<Record<string, unknown>> {
  const live = options.live()
  const keyRef = options.keyRef()
  const model = options.settings.defaultModel(live.model)
  return {
    keyRef,
    keyConfigured: Boolean(await resolveApiKey(options.ctx, keyRef)),
    useMcp: options.settings.defaultUseMcp(usesMcp(live)),
    model,
    models: await options.listModels(),
    sandbox: live.sandbox,
    cloudRepository: live.cloudRepository,
    mcpRuntime: live.mcpRuntime,
    mcpTransport: live.mcpTransport,
    mcpUrl: live.mcpUrl,
  }
}

function sessionView(
  options: { settings: SessionSettingsStore; live: () => Config },
  sessionId: string,
): Record<string, unknown> {
  const fallback = options.settings.defaultUseMcp(usesMcp(options.live()))
  const override = options.settings.sessionOverride(sessionId)
  return {
    sessionId,
    defaultUseMcp: fallback,
    override: override === undefined ? 'default' : override ? 'on' : 'off',
    useMcp: options.settings.sessionUseMcp(sessionId, fallback),
  }
}

async function modelOptionsView(
  options: {
    settings: SessionSettingsStore
    catalog: CursorModelCatalog
    defaultModel: () => string
  },
  sessionId: string | undefined,
  model: string,
): Promise<Record<string, unknown>> {
  const models = await options.catalog.models(options.defaultModel())
  const match = options.catalog.find(models, model)
  const saved = options.settings.modelChoices(sessionId, match?.id ?? model)
  const context = match ? namedParameter(match, 'context') : undefined
  const fast = match ? namedParameter(match, 'fast') : undefined
  const defaultContext = match?.params.find(param => param.id === 'context')?.value
  const defaultFast = match?.params.find(param => param.id === 'fast')?.value
  return {
    model: match?.id ?? model,
    ...context === undefined ? {} : {
      context: {
        name: context.displayName?.trim() || 'Context',
        current: saved.context && context.values.some(value => value.value === saved.context) ? saved.context : defaultContext,
        values: context.values.map(value => ({ value: value.value, name: value.displayName?.trim() || value.value })),
      },
    },
    ...fast === undefined ? {} : {
      fast: {
        name: fast.displayName?.trim() || 'Fast',
        current: saved.fast && fast.values.some(value => value.value === saved.fast) ? saved.fast : defaultFast ?? 'false',
        values: fast.values.map(value => ({ value: value.value, name: fastLabel(value.value, value.displayName) })),
      },
    },
  }
}

async function saveModelChoices(
  options: {
    settings: SessionSettingsStore
    catalog: CursorModelCatalog
    defaultModel: () => string
  },
  sessionId: string,
  model: string,
  patch: StoredModelChoices,
): Promise<void> {
  const models = await options.catalog.models(options.defaultModel())
  const match = options.catalog.find(models, model)
  if (!match) throw new Error(`Cursor model "${model}" is not in the catalog.`)
  if (patch.context !== undefined) {
    const context = namedParameter(match, 'context')
    if (!context?.values.some(value => value.value === patch.context)) {
      throw new Error(`Cursor model "${match.id}" does not offer context "${patch.context}".`)
    }
  }
  if (patch.fast !== undefined) {
    const fast = namedParameter(match, 'fast')
    if (!fast?.values.some(value => value.value === patch.fast)) {
      throw new Error(`Cursor model "${match.id}" does not offer fast "${patch.fast}".`)
    }
  }
  options.settings.setModelChoices(sessionId, match.id, patch)
}

function fastLabel(value: string, displayName: string | undefined): string {
  const named = displayName?.trim()
  if (named) return named
  if (value === 'true') return 'On'
  if (value === 'false') return 'Off'
  return value
}

async function saveConfig(
  options: {
    ctx: Context
    settings: SessionSettingsStore
    live: () => Config
    settingsNs: () => string
  },
  raw: unknown,
): Promise<void> {
  const body = asRecord(raw)
  const patch: Record<string, unknown> = {}
  if (typeof body.useMcp === 'boolean') {
    options.settings.setDefault({ useMcp: body.useMcp })
    patch.useMcp = body.useMcp
    patch.runtime = body.useMcp ? 'mcp' : 'local'
  }
  if (typeof body.model === 'string' && body.model.trim()) {
    options.settings.setDefault({ model: body.model.trim() })
    patch.model = body.model.trim()
  }
  if (typeof body.sandbox === 'boolean') patch.sandbox = body.sandbox
  if (typeof body.cloudRepository === 'string') patch.cloudRepository = body.cloudRepository.trim()
  if (body.mcpRuntime === 'local' || body.mcpRuntime === 'cloud') patch.mcpRuntime = body.mcpRuntime
  if (body.mcpTransport === 'stdio' || body.mcpTransport === 'streamable-http') patch.mcpTransport = body.mcpTransport
  if (typeof body.mcpUrl === 'string') patch.mcpUrl = body.mcpUrl.trim()

  const settings = options.ctx.reflect.get('settings', false) as SettingsWriter | undefined
  if (settings?.update && Object.keys(patch).length) {
    await settings.update(options.settingsNs(), patch)
  }
}

async function saveKey(
  options: { ctx: Context; keyRef: () => string },
  value: string,
): Promise<void> {
  const credentials = options.ctx.reflect.get('credentials', false) as CredentialWriter | undefined
  if (credentials?.set) {
    await credentials.set(options.keyRef(), value)
    return
  }
  writeStoredCredential(options.keyRef(), value)
}

async function clearKey(options: { ctx: Context; keyRef: () => string }): Promise<void> {
  const credentials = options.ctx.reflect.get('credentials', false) as CredentialWriter | undefined
  if (credentials?.unset) {
    await credentials.unset(options.keyRef())
    return
  }
  clearStoredCredential(options.keyRef())
}

function sameOriginWrite(req: IncomingMessage): boolean {
  const site = header(req, 'sec-fetch-site')
  return !site || site === 'same-origin' || site === 'none'
}

function header(req: IncomingMessage, name: string): string | undefined {
  const value = req.headers[name]
  return Array.isArray(value) ? value[0] : value
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  for await (const chunk of req as AsyncIterable<Uint8Array | string>) chunks.push(Buffer.from(chunk))
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  const parsed: unknown = JSON.parse(raw)
  return parsed
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.end(`${JSON.stringify(body)}\n`)
}
