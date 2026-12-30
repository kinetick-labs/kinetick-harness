/** Native welcome operations using the shared Web authentication and RPC APIs. */

import { randomUUID } from 'node:crypto'

/** Metadata needed before the native entry or workspace becomes visible. */
export interface WelcomeState {
  readonly hasApiKey: boolean
  readonly localePreference: string | null
  /** Effective Host theme preference; absent or invalid optional theme settings use system appearance. */
  readonly themePreference: 'light' | 'dark' | 'system'
}

/** Narrow operations available to the native welcome flow. */
export interface DesktopWelcomeBackend {
  /** @returns Configured-key presence and the shared language and theme preferences, without credential values. */
  read(): Promise<WelcomeState>
  /** @returns The saved UI language without provider requests. */
  readLocalePreference(): Promise<string | null>
  /**
   * @param apiKey - User-entered DeepSeek API key.
   * @returns A safe write outcome without provider diagnostics.
   */
  save(apiKey: string): Promise<{ ok: boolean }>
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Route whose API key the welcome step stores when none is configured. */
const WELCOME_PROVIDER = 'deepseek'

/**
 * The conventional credential reference for a provider route: the catalog
 * profile records it as `apiKeyEnv` when a key is stored from the welcome step.
 * @param provider - provider route id.
 * @returns the derived reference name (e.g. `DEEPSEEK_API_KEY`).
 */
function keyRefOf(provider: string): string {
  return `${provider.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_API_KEY`
}

/**
 * Connect the native HTTP client to the Desktop Host; every request sends `cookie` explicitly and uses no cookie jar.
 * @param hostUrl - URL of the running Desktop Host; only its origin is used.
 * @param cookie - Desktop-private authentication header for this owned Host.
 * @param send - HTTP client for Host requests.
 * @returns metadata reads and write-only credential operations over standard RPC.
 */
export function connectDesktopWelcome(
  hostUrl: string,
  cookie: string,
  send: (input: string, init?: RequestInit) => Promise<Response> = fetch,
): DesktopWelcomeBackend {
  const origin = new URL(hostUrl).origin
  const invoke = async (
    request: { namespace: string; method: string; args: Record<string, unknown> },
    signal?: AbortSignal,
  ): Promise<unknown> => {
    const rpcId = randomUUID()
    const method = `${request.namespace}/${request.method}`
    const response = await send(new URL(`/api/${method}`, origin).href, {
      method: 'POST', redirect: 'error', ...(signal === undefined ? {} : { signal }),
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ type: 'client-request', rpcId, method, payload: { args: request.args } }),
    })
    if (!response.ok) throw new Error('desktop welcome: Web request failed')
    const envelope: unknown = await response.json()
    if (!record(envelope) || envelope.type !== 'server-response' || envelope.rpcId !== rpcId
      || !record(envelope.result) || envelope.result.ok !== true) {
      throw new Error('desktop welcome: Web RPC failed')
    }
    return envelope.result.value
  }
  const describeSettings = async (): Promise<unknown[]> => {
    const settings = await invoke({ namespace: 'settings', method: 'describe', args: {} })
    if (!record(settings) || !Array.isArray(settings.namespaces)) throw new Error('desktop welcome: missing settings namespaces')
    const namespaces: unknown[] = settings.namespaces
    return namespaces
  }
  const localePreference = (namespaces: unknown[]): string | null => {
    const locale: unknown = namespaces.find((item: unknown) => record(item) && item.ns === 'locale')
    if (!record(locale) || !record(locale.value)
      || (locale.value.preference !== undefined && typeof locale.value.preference !== 'string')) {
      throw new Error('desktop welcome: invalid locale preference')
    }
    return locale.value.preference ?? null
  }
  const themePreference = (namespaces: unknown[]): WelcomeState['themePreference'] => {
    const theme = namespaces.find(item => record(item) && item.ns === 'ui-theme')
    if (theme === undefined) return 'system'
    const preference = record(theme) && record(theme.value) ? theme.value.preference : undefined
    if (preference === 'light' || preference === 'dark' || preference === 'system') return preference
    console.warn('desktop appearance: invalid Host theme preference; using system appearance')
    return 'system'
  }
  /** Resolve each provider's settings address against the described namespaces. */
  const settingsAt = (namespaces: unknown[], provider: unknown): Record<string, unknown> | undefined => {
    if (!record(provider) || typeof provider.settingsNs !== 'string' || !Array.isArray(provider.settingsPath)) {
      throw new Error('desktop welcome: invalid provider settings address')
    }
    const namespace: unknown = namespaces.find((item: unknown) => record(item) && item.ns === provider.settingsNs)
    let value: unknown = record(namespace) ? namespace.value : undefined
    for (const key of provider.settingsPath as unknown[]) {
      if (typeof key !== 'string') throw new Error('desktop welcome: invalid provider settings path')
      value = record(value) ? value[key] : undefined
    }
    return record(value) ? value : undefined
  }
  const listProviders = async (): Promise<unknown[]> => {
    const providers = await invoke({ namespace: 'llm', method: 'listConfigurableProviders', args: {} })
    if (!Array.isArray(providers)) throw new Error('desktop welcome: invalid provider directory')
    const list: unknown[] = providers
    return list
  }
  const read = async (): Promise<WelcomeState> => {
    const namespaces = await describeSettings()
    const providers = await listProviders()
    const refs = providers.flatMap((provider: unknown) => {
      const value = settingsAt(namespaces, provider)
      return value !== undefined && typeof value.apiKeyEnv === 'string' ? [value.apiKeyEnv] : []
    })
    const unique = [...new Set(refs)]
    const states: Record<string, unknown> = {}
    // credentials.describe accepts at most 64 references per request.
    for (let offset = 0; offset < unique.length; offset += 64) {
      const batch = await invoke({ namespace: 'credentials', method: 'describe', args: { refs: unique.slice(offset, offset + 64) } })
      if (!record(batch)) throw new Error('desktop welcome: invalid credential metadata')
      Object.assign(states, batch)
    }
    return {
      hasApiKey: Object.values(states).some(value => record(value) && value.configured === true),
      localePreference: localePreference(namespaces),
      themePreference: themePreference(namespaces),
    }
  }
  return {
    read,
    async readLocalePreference() {
      return localePreference(await describeSettings())
    },
    async save(apiKey) {
      if (!/^[\x21-\x7e]+$/.test(apiKey)) return { ok: false }
      try {
        const namespaces = await describeSettings()
        const providers = await listProviders()
        const provider = providers.find((item: unknown) => record(item) && item.provider === WELCOME_PROVIDER)
        if (provider === undefined || !record(provider) || typeof provider.settingsNs !== 'string'
          || !Array.isArray(provider.settingsPath)) return { ok: false }
        const namespace: unknown = namespaces.find((item: unknown) => record(item) && item.ns === provider.settingsNs)
        if (!record(namespace) || typeof namespace.revision !== 'number') return { ok: false }
        const profile = settingsAt(namespaces, provider)
        const ref = profile !== undefined && typeof profile.apiKeyEnv === 'string' ? profile.apiKeyEnv : keyRefOf(WELCOME_PROVIDER)
        if (profile?.apiKeyEnv !== ref) {
          const path = [...provider.settingsPath as unknown[], 'apiKeyEnv']
          if (path.some(segment => typeof segment !== 'string')) return { ok: false }
          await invoke({
            namespace: 'settings',
            method: 'mutate',
            args: {
              ns: provider.settingsNs,
              ops: [{ op: 'set', path, value: ref }],
              expectedRevision: namespace.revision,
            },
          })
        }
        await invoke({ namespace: 'credentials', method: 'set', args: { ref, value: apiKey } })
        return { ok: true }
      } catch {
        // Provider diagnostics may contain credentials; the native form owns failure copy.
        return { ok: false }
      }
    },
  }
}
