import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { pluginConfigPath, sessionSettingsPath } from './home.ts'

export type McpSwitch = 'on' | 'off' | 'default'

interface PluginState {
  useMcp?: boolean
  model?: string
}

interface SessionState {
  sessions: Record<string, { useMcp?: boolean }>
}

export class SessionSettingsStore {
  constructor(
    private readonly configFile = pluginConfigPath(),
    private readonly sessionsFile = sessionSettingsPath(),
  ) {}

  defaultUseMcp(fallback: boolean): boolean {
    const state = this.readConfig()
    return typeof state.useMcp === 'boolean' ? state.useMcp : fallback
  }

  defaultModel(fallback: string): string {
    const model = this.readConfig().model?.trim()
    return model || fallback
  }

  setDefault(patch: PluginState): PluginState {
    const next = { ...this.readConfig(), ...patch }
    this.writeJson(this.configFile, next)
    return next
  }

  sessionUseMcp(sessionId: string | undefined, fallback: boolean): boolean {
    if (!sessionId) return fallback
    const override = this.readSessions().sessions[sessionId]?.useMcp
    return typeof override === 'boolean' ? override : fallback
  }

  setSessionMcp(sessionId: string, value: McpSwitch): boolean | undefined {
    const state = this.readSessions()
    if (value === 'default') {
      state.sessions = Object.fromEntries(Object.entries(state.sessions).filter(([key]) => key !== sessionId))
    } else {
      state.sessions[sessionId] = { useMcp: value === 'on' }
    }
    this.writeJson(this.sessionsFile, state)
    return value === 'default' ? undefined : value === 'on'
  }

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
