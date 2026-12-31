import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { pluginConfigPath, sessionSettingsPath } from './home.ts'

/** Per-session MCP override. `default` restores the plugin default. */
export type McpSwitch = 'on' | 'off' | 'default'

/** Context size and fast mode saved for one Cursor model. */
export interface StoredModelChoices {
  context?: string
  fast?: string
}

interface PluginState {
  useMcp?: boolean
  model?: string
  modelChoices?: Record<string, StoredModelChoices>
}

interface SessionRecord {
  useMcp?: boolean
  modelChoices?: Record<string, StoredModelChoices>
}

interface SessionState {
  sessions: Record<string, SessionRecord>
}

/** Saved plugin defaults and per-session MCP and model choices. */
export class SessionSettingsStore {
  constructor(
    private readonly configFile = pluginConfigPath(),
    private readonly sessionsFile = sessionSettingsPath(),
  ) {}

  /**
   * Saved MCP default, or the configured fallback.
   * @param fallback - value used when no default has been saved.
   * @returns whether MCP is the default.
   */
  defaultUseMcp(fallback: boolean): boolean {
    const state = this.readConfig()
    return typeof state.useMcp === 'boolean' ? state.useMcp : fallback
  }

  /**
   * Saved default model, or the configured fallback.
   * @param fallback - model id used when no default has been saved.
   * @returns the default model id.
   */
  defaultModel(fallback: string): string {
    const model = this.readConfig().model?.trim()
    return model || fallback
  }

  /**
   * Save plugin defaults.
   * @param patch - fields to store.
   * @returns the saved defaults.
   */
  setDefault(patch: PluginState): PluginState {
    const next = { ...this.readConfig(), ...patch }
    this.writeJson(this.configFile, next)
    return next
  }

  /**
   * Whether one session uses MCP.
   * @param sessionId - session to read. Omission uses the fallback.
   * @param fallback - value used when the session has no override.
   * @returns whether MCP is on for the session.
   */
  sessionUseMcp(sessionId: string | undefined, fallback: boolean): boolean {
    if (!sessionId) return fallback
    const override = this.readSessions().sessions[sessionId]?.useMcp
    return typeof override === 'boolean' ? override : fallback
  }

  /**
   * Set or clear the MCP override for one session.
   * @param sessionId - session to update.
   * @param value - `on`, `off`, or `default`.
   * @returns the stored override, or undefined when the session follows the default.
   */
  setSessionMcp(sessionId: string, value: McpSwitch): boolean | undefined {
    const state = this.readSessions()
    const current = state.sessions[sessionId] ?? {}
    if (value === 'default') {
      const { useMcp: _useMcp, ...rest } = current
      if (rest.modelChoices && Object.keys(rest.modelChoices).length > 0) state.sessions[sessionId] = rest
      else {
        const { [sessionId]: _removed, ...remaining } = state.sessions
        state.sessions = remaining
      }
    } else {
      state.sessions[sessionId] = { ...current, useMcp: value === 'on' }
    }
    this.writeJson(this.sessionsFile, state)
    return value === 'default' ? undefined : value === 'on'
  }

  /**
   * Context and fast choices for one model. A session value wins over the saved default.
   * @param sessionId - session whose override is read; omission reads the default.
   * @param model - Cursor model id.
   * @returns saved choices, or an empty object.
   */
  modelChoices(sessionId: string | undefined, model: string): StoredModelChoices {
    const defaults = this.readConfig().modelChoices?.[model] ?? {}
    if (!sessionId) return { ...defaults }
    const session = this.readSessions().sessions[sessionId]?.modelChoices?.[model] ?? {}
    return { ...defaults, ...session }
  }

  /**
   * Save context or fast for one model on one session, and as the default compaction reads.
   * @param sessionId - session that made the choice.
   * @param model - Cursor model id.
   * @param patch - context or fast value to store.
   * @returns the merged choices for that session and model.
   */
  setModelChoices(sessionId: string, model: string, patch: StoredModelChoices): StoredModelChoices {
    const config = this.readConfig()
    const nextDefault = { ...config.modelChoices?.[model], ...patch }
    this.writeJson(this.configFile, {
      ...config,
      modelChoices: { ...config.modelChoices, [model]: nextDefault },
    })
    const state = this.readSessions()
    const current = state.sessions[sessionId] ?? {}
    const nextSession = { ...current.modelChoices?.[model], ...patch }
    state.sessions[sessionId] = {
      ...current,
      modelChoices: { ...current.modelChoices, [model]: nextSession },
    }
    this.writeJson(this.sessionsFile, state)
    return this.modelChoices(sessionId, model)
  }

  /**
   * Stored MCP override for one session.
   * @param sessionId - session to read.
   * @returns the override, or undefined when the session follows the default.
   */
  sessionOverride(sessionId: string): boolean | undefined {
    return this.readSessions().sessions[sessionId]?.useMcp
  }

  private readConfig(): PluginState {
    return readJson<PluginState>(this.configFile, {})
  }

  private readSessions(): SessionState {
    const state = readJson<SessionState>(this.sessionsFile, { sessions: {} })
    return { sessions: state.sessions }
  }

  private writeJson(path: string, value: unknown): void {
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
    writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 })
  }
}

/**
 * Parse an MCP switch from user input.
 * @param value - raw switch text.
 * @returns the switch, or undefined when the text is not recognized.
 */
export function parseMcpSwitch(value: string | undefined): McpSwitch | undefined {
  const normalized = value?.trim().toLowerCase()
  if (normalized === 'on' || normalized === 'true' || normalized === 'mcp') return 'on'
  if (normalized === 'off' || normalized === 'false' || normalized === 'local') return 'off'
  if (normalized === 'default' || normalized === 'reset') return 'default'
  return undefined
}

function readJson<T>(path: string, fallback: T): T {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as T
  } catch {
    return fallback
  }
}
