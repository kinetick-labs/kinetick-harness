import type { Context } from '@deepseek-ai/cordis'
import type {} from '@kinetick-labs/kh-llm'
import { CursorLlmAdapter } from './adapter.ts'
import { CursorModelCatalog } from './catalog.ts'
import { Config, usesMcp } from './config.ts'
import { resolveApiKey } from './credentials.ts'
import { HarnessSessionStore } from './harness-session.ts'
import { registerPluginHttp } from './http.ts'
import { snapshotConfig } from './live.ts'
import { McpAgentBackend } from './mcp-backend.ts'
import { resolveAgentCwd, resolveWorkspaceRoot } from './paths.ts'
import { AgentRouter } from './router.ts'
import { SdkAgentBackend } from './sdk-backend.ts'
import { liveCursorSdk } from './sdk-port.ts'
import { parseMcpSwitch, SessionSettingsStore } from './session-settings.ts'
import { registerCursorAgentTools } from './tools.ts'
import { BOOT_GLOBAL, SETTINGS_NS } from './names.ts'

export const name = 'kh-cursor-plugin'
export const inject = ['tools', 'llm']
export { Config }
export type { Config as ConfigType }

export function apply(ctx: Context, config: Config): void {
  const live = () => snapshotConfig(config)
  const initial = live()
  const workspaceRoot = resolveWorkspaceRoot(initial.cwd)
  const settings = new SessionSettingsStore()
  const keyRef = () => live().apiKeyEnv.trim() || 'CURSOR_API_KEY'
  const currentKey = () => resolveApiKey(ctx, keyRef())

  const local = new SdkAgentBackend({
    config: initial,
    readConfig: live,
    workspaceRoot,
    resolveApiKey: currentKey,
    sdk: liveCursorSdk,
    forceRuntime: 'local',
  })
  const cloudSdk = new SdkAgentBackend({
    config: initial,
    readConfig: live,
    workspaceRoot,
    resolveApiKey: currentKey,
    sdk: liveCursorSdk,
    forceRuntime: 'cloud',
  })
  const mcp = new McpAgentBackend(initial, undefined, currentKey, live)
  const router = new AgentRouter({ config: initial, readConfig: live, local, cloudSdk, mcp, settings })
  const sessions = new HarnessSessionStore(liveCursorSdk)
  const catalog = new CursorModelCatalog(async () => liveCursorSdk.listModels(await currentKey()))

  ctx.effect(() => {
    return () => {
      sessions.closeAll()
      void router.dispose()
    }
  })

  const llm = ctx.llm as typeof ctx.llm & {
    registerConfigurableProviders(entries: Array<{
      provider: string
      displayName: string
      settingsNs: string
      settingsPath: readonly string[]
      nativeAuth?: { env: readonly string[]; oauth: boolean }
    }>): () => void
  }
  llm.registerConfigurableProviders([{
    provider: initial.providerId || 'cursor',
    displayName: 'Cursor',
    settingsNs: entryId(ctx) || SETTINGS_NS,
    settingsPath: [],
    nativeAuth: { env: [keyRef()], oauth: false },
  }])

  if (initial.provider) {
    const adapter = new CursorLlmAdapter({
      sessions,
      listModels: async () => liveCursorSdk.listModels(await currentKey()),
      catalog,
      resolveApiKey: currentKey,
      cwdFor: sessionId => sessionCwd(ctx, sessionId, workspaceRoot, live().allowCwdOutsideWorkspace),
      sandbox: () => live().sandbox,
      defaultModel: () => settings.defaultModel(live().model),
      contextWindow: () => live().contextWindow,
      modelChoices: (sessionId, model) => settings.modelChoices(sessionId, model),
    })
    ctx.llm.registerAdapter([initial.providerId || 'cursor'], adapter)
  }

  const events = ctx as Context & {
    on(event: string, listener: (...args: unknown[]) => void): void
  }
  events.on('webserver/index-inject', (table: unknown) => {
    if (!Array.isArray(table)) return
    table.push({
      kind: 'global',
      name: BOOT_GLOBAL,
      value: {
        provider: initial.providerId || 'cursor',
        keyRef: keyRef(),
        settingsNs: entryId(ctx) || SETTINGS_NS,
        useMcp: settings.defaultUseMcp(usesMcp(live())),
      },
    })
  })
  let previous = initial
  events.on('loader/volatile-update', () => {
    const next = live()
    if (usesMcp(next) !== usesMcp(previous) || next.model !== previous.model) {
      settings.setDefault({
        useMcp: usesMcp(next),
        model: next.model,
      })
    }
    previous = next
  })

  const disposeHttp = registerPluginHttp({
    ctx,
    settings,
    live,
    settingsNs: () => entryId(ctx) || SETTINGS_NS,
    keyRef,
    listModels: async () => {
      const models = await catalog.models(settings.defaultModel(live().model))
      return models.map(model => ({ id: model.id, name: model.name }))
    },
    catalog,
    defaultModel: () => settings.defaultModel(live().model),
  })
  if (disposeHttp) {
    ctx.effect(() => disposeHttp)
  }

  let listedCursor = ''
  const refreshCursorModels = async (): Promise<void> => {
    if (live().modelsMaxAgeMs === 0) return
    try {
      const models = await catalog.models(settings.defaultModel(live().model))
      const fingerprint = models.map(model => `${model.id}\t${model.name}\t${JSON.stringify(model.parameters)}`).join('\n')
      if (fingerprint !== listedCursor) {
        listedCursor = fingerprint
        ctx.emit('llm/models-updated', initial.providerId || 'cursor')
      }
    } catch (error) {
      ctx.logger.warn('kh-cursor-plugin: Cursor model listing refresh failed')
      ctx.logger.warn(error)
    }
  }
  void refreshCursorModels()
  const refreshEvery = live().modelsMaxAgeMs
  if (refreshEvery > 0) {
    ctx.effect(() => {
      const timer = setInterval(() => { void refreshCursorModels() }, refreshEvery)
      timer.unref?.()
      return () => { clearInterval(timer) }
    })
  }

  registerCommands(ctx, settings, live, currentKey)
  registerCursorAgentTools((tool) => {
    ctx.tools.register(tool)
  }, router, initial, settings)
}

interface SessionLookup {
  get?(id: string): { header?: { cwd?: string } } | undefined
}

function sessionCwd(
  ctx: Context,
  sessionId: string | undefined,
  workspaceRoot: string,
  allowOutsideWorkspace: boolean,
): string {
  if (!sessionId) return workspaceRoot
  let resolved: string | undefined
  try {
    resolved = resolveSessionCwd(ctx, sessionId, workspaceRoot, allowOutsideWorkspace)
  } catch (error) {
    void error /* Fall back to the plugin workspace when the session directory is unavailable. */
  }
  return resolved ?? workspaceRoot
}

function resolveSessionCwd(ctx: Context, sessionId: string, workspaceRoot: string, allowOutsideWorkspace: boolean): string | undefined {
  const sessions = ctx.reflect.get('sessions', false) as SessionLookup | undefined
  const cwd = sessions?.get?.(sessionId)?.header?.cwd
  if (typeof cwd === 'string' && cwd.trim()) {
    return resolveAgentCwd(cwd, workspaceRoot, allowOutsideWorkspace)
  }
  return undefined
}

function entryId(ctx: Context): string | undefined {
  const fiber = (ctx as Context & { fiber?: { entry?: { options?: { id?: string } } } }).fiber
  const id = fiber.entry?.options?.id
  return typeof id === 'string' && id ? id : undefined
}

function registerCommands(
  ctx: Context,
  settings: SessionSettingsStore,
  live: () => Config,
  currentKey: () => Promise<string | undefined>,
): void {
  const commands = ctx.reflect.get('commands', false) as {
    register?(definition: {
      name: string
      description: string
      input?: { hint: string }
      recordInput?: boolean
      handler: (invocation: { agent?: { id?: string }; rawInput: string }) => { kind: 'success' | 'error'; text: string } | Promise<{ kind: 'success' | 'error'; text: string }>
    }): void
  } | undefined
  if (!commands?.register) return

  commands.register({
    name: 'cursor-mcp',
    description: 'Turn Cursor MCP on or off for this session, or restore the plugin default.',
    input: { hint: 'on | off | default' },
    handler: ({ agent, rawInput }) => {
      const sessionId = agent?.id
      if (!sessionId) return { kind: 'error', text: 'This command needs an open session.' }
      const mode = parseMcpSwitch(rawInput)
      if (!mode) return { kind: 'error', text: 'Use /cursor-mcp on, /cursor-mcp off, or /cursor-mcp default.' }
      settings.setSessionMcp(sessionId, mode)
      const enabled = settings.sessionUseMcp(sessionId, settings.defaultUseMcp(usesMcp(live())))
      return {
        kind: 'success',
        text: mode === 'default'
          ? `This session follows the plugin default: MCP ${enabled ? 'on' : 'off'}.`
          : `This session now uses MCP ${enabled ? 'on' : 'off'}. Other sessions are unchanged.`,
      }
    },
  })

  commands.register({
    name: 'cursor-key',
    description: 'Show whether the Cursor API key is configured. Save the key in Settings or with kh-cursor-plugin key set.',
    recordInput: false,
    handler: async () => {
      const configured = Boolean(await currentKey())
      return {
        kind: configured ? 'success' : 'error',
        text: configured
          ? 'A Cursor API key is configured.'
          : 'No Cursor API key is configured. Save one in Settings → Models, or run kh-cursor-plugin key set.',
      }
    },
  })
}
