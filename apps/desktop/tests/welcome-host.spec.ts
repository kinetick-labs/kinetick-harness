/** Native onboarding reuses authenticated Web RPC and never reads credential values. */
import { describe, expect, it, vi } from 'vitest'
import { connectDesktopWelcome } from '../src/welcome-backend.ts'

function transport(preference?: string) {
  const keys = new Map<string, string>()
  const mutations: { ns: string; ops: unknown[]; expectedRevision: number | undefined }[] = []
  const namespaces: { ns: string; value: Record<string, unknown>; revision: number }[] = [
    { ns: 'llm-pi-ai', value: { providers: {} }, revision: 3 },
    { ns: 'locale', value: preference === undefined ? {} : { preference }, revision: 1 },
  ]
  let providers: unknown[] = [
    { provider: 'deepseek', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'deepseek'] },
    { provider: 'example', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'example'] },
  ]
  const send = vi.fn<NonNullable<Parameters<typeof connectDesktopWelcome>[2]>>(async (_input, init) => {
    type Op = { op: string; path: string[]; value?: unknown }
    const { rpcId, method, payload } = JSON.parse(init!.body as string) as {
      rpcId: string
      method: string
      payload: { args: { ref: string; value: string; refs: string[]; ns: string; expectedRevision?: number; ops: Op[] } }
    }
    let value: unknown
    if (method === 'settings/describe') value = { writable: true, hasDocument: true, namespaces }
    else if (method === 'llm/listConfigurableProviders') value = providers
    else if (method === 'settings/mutate') {
      mutations.push({ ns: payload.args.ns, ops: payload.args.ops, expectedRevision: payload.args.expectedRevision })
      const namespace = namespaces.find(item => item.ns === payload.args.ns)!
      const point: Record<string, unknown> = namespace.value
      for (const op of payload.args.ops) {
        const parent = op.path.slice(0, -1).reduce<Record<string, unknown>>((node, key) => {
          const child = node[key]
          if (typeof child !== 'object' || child === null) {
            const created: Record<string, unknown> = {}
            node[key] = created
            return created
          }
          return child as Record<string, unknown>
        }, point)
        parent[op.path.at(-1)!] = op.value
      }
      namespace.revision++
      value = { ns: namespace.ns, value: namespace.value, revision: namespace.revision }
    } else if (method === 'credentials/set') keys.set(payload.args.ref, payload.args.value)
    else value = Object.fromEntries(payload.args.refs.map(ref => [ref, { configured: keys.has(ref), writable: true }]))
    return Response.json({ type: 'server-response', rpcId, result: { ok: true, value } })
  })
  return { send, keys, namespaces, mutations, setProviders(next: unknown[]) { providers = next } }
}

const url = 'http://127.0.0.1:19387/'
const cookie = 'kh-auth-fixture=signed'

describe('desktop welcome Web operations', () => {
  it.each(['light', 'dark', 'system'] as const)('reads the live %s theme in the existing settings request', async (preference) => {
    const host = transport()
    host.namespaces.push({ ns: 'ui-theme', value: { preference }, revision: 1 })
    const backend = connectDesktopWelcome(url, cookie, host.send)
    expect(await backend.read()).toMatchObject({ themePreference: preference })
    expect(host.send.mock.calls.filter(([input]) => input.endsWith('/api/settings/describe'))).toHaveLength(1)
    host.namespaces.find(item => item.ns === 'ui-theme')!.value.preference = 'system'
    expect(await backend.read()).toMatchObject({ themePreference: 'system' })
  })

  it('falls back for an invalid optional theme without blocking startup metadata', async () => {
    const host = transport()
    host.namespaces.push({ ns: 'ui-theme', value: { preference: 'invalid' }, revision: 1 })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      expect(await connectDesktopWelcome(url, cookie, host.send).read()).toMatchObject({ themePreference: 'system' })
      expect(warn).toHaveBeenCalledOnce()
    } finally { warn.mockRestore() }
  })

  it('stores the DeepSeek key like any other provider and reports it as configured', async () => {
    const host = transport()
    const backend = connectDesktopWelcome(url, cookie, host.send)
    expect(await backend.read()).toMatchObject({ hasApiKey: false })
    expect(await backend.save('sk-example')).toEqual({ ok: true })
    expect(host.mutations).toEqual([{ ns: 'llm-pi-ai', expectedRevision: 3,
      ops: [{ op: 'set', path: ['providers', 'deepseek', 'apiKeyEnv'], value: 'DEEPSEEK_API_KEY' }] }])
    expect(host.keys.get('DEEPSEEK_API_KEY')).toBe('sk-example')
    expect(await backend.read()).toEqual({ hasApiKey: true, localePreference: null, themePreference: 'system' })
    for (const [input, init] of host.send.mock.calls) {
      expect(input).toMatch(/^http:\/\/127\.0\.0\.1:19387\/api\//u)
      expect(init).toMatchObject({ redirect: 'error', headers: { cookie } })
      expect(init).not.toHaveProperty('credentials')
    }
  })

  it('reuses a DeepSeek profile that already names a credential reference', async () => {
    const host = transport()
    host.namespaces[0]!.value.providers = { deepseek: { apiKeyEnv: 'CUSTOM_DEEPSEEK_KEY' } }
    const backend = connectDesktopWelcome(url, cookie, host.send)
    expect(await backend.save('sk-example')).toEqual({ ok: true })
    expect(host.mutations).toEqual([])
    expect(host.keys.get('CUSTOM_DEEPSEEK_KEY')).toBe('sk-example')
    expect(await backend.read()).toMatchObject({ hasApiKey: true })
  })

  it('reads the explicit language preference and recognizes another provider key', async () => {
    const host = transport('zh')
    host.namespaces[0]!.value.providers = { example: { apiKeyEnv: 'EXAMPLE_API_KEY' } }
    host.keys.set('EXAMPLE_API_KEY', 'sk-other')
    const backend = connectDesktopWelcome(url, cookie, host.send)
    expect(await backend.read()).toMatchObject({ localePreference: 'zh', hasApiKey: true })
    host.keys.clear()
    expect(await backend.read()).toMatchObject({ hasApiKey: false })
    expect(host.send.mock.calls.every(([, init]) => !(init?.body as string | undefined)?.includes('credentials/set'))).toBe(true)
  })

  it('reads language without querying model providers', async () => {
    const host = transport('zh')
    const backend = connectDesktopWelcome(url, cookie, host.send)
    host.send.mockClear()
    expect(await backend.readLocalePreference()).toBe('zh')
    expect(host.send).toHaveBeenCalledOnce()
    expect(host.send.mock.calls[0]![0]).toContain('/api/settings/describe')
  })

  it('refuses to save when the directory lists no DeepSeek provider', async () => {
    const host = transport()
    host.setProviders([{ provider: 'example', settingsNs: 'llm-pi-ai', settingsPath: ['providers', 'example'] }])
    const backend = connectDesktopWelcome(url, cookie, host.send)
    expect(await backend.read()).toMatchObject({ hasApiKey: false })
    expect(await backend.save('sk-example')).toEqual({ ok: false })
    expect(host.mutations).toEqual([])
    expect(host.keys.size).toBe(0)
  })

  it.each(['', 'bad key', 'key\n'])('rejects malformed keys without contacting a provider: %s', async (value) => {
    const host = transport()
    const backend = connectDesktopWelcome(url, cookie, host.send)
    host.send.mockClear()
    expect(await backend.save(value)).toEqual({ ok: false })
    expect(host.send).not.toHaveBeenCalled()
  })

  it('keeps provider diagnostics out of failures and rejects unmatched RPC envelopes', async () => {
    const host = transport()
    const backend = connectDesktopWelcome(url, cookie, host.send)
    host.send.mockRejectedValueOnce(new Error('private credential «redacted:sk-…»'))
    expect(await backend.save('sk-example')).toEqual({ ok: false })
    host.send.mockResolvedValueOnce(Response.json({ type: 'server-response', rpcId: 'other', result: { ok: true } }))
    await expect(backend.read()).rejects.toThrow('Web RPC failed')
  })
})
