/**
 * Real Loader composition: the web seam and this provider boot from a
 * `cordis.yml`, so config passes through schemastery and live volatile accessors
 * exactly as in a deployment, then a search reaches the local RustXNG server.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import type { ModuleLoaderV2 } from '@deepseek-ai/cordis-plugin-loader'
import { boot } from '@kinetick-labs/kh-app-boot'
import WebRuntime from '@kinetick-labs/kh-web'
import * as rustxngPlugin from '@kinetick-labs/kh-web-rustxng'

const cleanups: Array<() => Promise<void>> = []

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup()
})

const MODULES = new Map<string, unknown>([
  ['@kinetick-labs/kh-web', WebRuntime],
  ['@kinetick-labs/kh-web-rustxng', rustxngPlugin],
])

async function bootComposition(search: Record<string, unknown>) {
  const server: Server = createServer((req, res) => {
    if (req.url?.startsWith('/search?')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ results: [{ title: 'RustXNG', url: 'https://example.test/page', content: 'Found.', publishedDate: '2026-12-23' }] }))
      return
    }
    res.writeHead(404)
    res.end()
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  cleanups.push(async () => {
    server.closeAllConnections()
    await new Promise<void>(resolve => server.close(() => { resolve() }))
  })

  const root = await mkdtemp(join(tmpdir(), 'kh-web-rustxng-composition-'))
  cleanups.push(async () => { await rm(root, { recursive: true, force: true }) })
  const previousHome = process.env.KH_HOME
  process.env.KH_HOME = root
  cleanups.push(async () => {
    if (previousHome === undefined) Reflect.deleteProperty(process.env, 'KH_HOME')
    else process.env.KH_HOME = previousHome
  })
  const configPath = join(root, 'cordis.yml')
  await writeFile(configPath, JSON.stringify([
    { id: 'web', name: '@kinetick-labs/kh-web', config: { searchProvider: 'rustxng' } },
    { id: 'web-rustxng', name: '@kinetick-labs/kh-web-rustxng', config: { baseURL: search.baseURL ?? baseURL, ...search } },
  ]))
  const ctx: Context = await boot('web-rustxng-composition', configPath, [], (host) => {
    const modules: ModuleLoaderV2 = {
      version: 'v2', loadCache: new Map(),
      async import(specifier) {
        if (!MODULES.has(specifier)) throw new Error(`Unexpected fixture module ${specifier}`)
        return MODULES.get(specifier)
      },
      register(): never { throw new Error('Unexpected module hook registration') },
      getOrCreateModuleJob(): never { throw new Error('Unexpected module job creation') },
      resolveSync(): never { throw new Error('Unexpected synchronous module resolution') },
      load(): never { throw new Error('Unexpected module load') },
    }
    host.loader.internal = modules
  })
  cleanups.push(async () => { await ctx.fiber.dispose() })
  return { ctx, baseURL }
}

describe('web-rustxng over the real web seam', () => {
  it('registers the rustxng provider, selects it by config, and serves a live search', async () => {
    const { ctx, baseURL } = await bootComposition({})
    const [listed] = ctx.web.listProviders().search
    expect(listed).toMatchObject({ id: 'rustxng', title: 'RustXNG' })
    const description = listed?.description
    if (typeof description !== 'object' || description === null) throw new Error('expected a localized description')
    expect(description.en).toContain('RustXNG')
    expect(ctx.web.listProviders().search.map(row => row.id)).toEqual(['rustxng'])
    expect(await ctx.web.searchReady()).toBe(true)

    const result = await ctx.web.search({ query: 'rustxng', maxResults: 3 })
    expect(result).toEqual({ sources: [
      { url: 'https://example.test/page', title: 'RustXNG', snippet: 'Found.', publishedAt: '2026-12-23' },
    ], truncated: false })
    expect(baseURL).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
  })

  it('reports a misconfigured baseURL as an unavailable configured provider', async () => {
    const { ctx } = await bootComposition({ baseURL: 'ftp://search.test' })
    // Readiness answers true when selection fails: the operation itself carries the diagnostic.
    expect(await ctx.web.searchReady()).toBe(true)
    await expect(ctx.web.search({ query: 'q' }))
      .rejects.toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_CONFIGURED_UNAVAILABLE' }))
  })
})
