import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import {
  RUSTXNG_DEFAULT_BASE_URL,
  RUSTXNG_DEFAULT_TIMEOUT_MS,
  RUSTXNG_MAX_RESULTS,
  RUSTXNG_PROVIDER_ID,
  RustxngSearchProvider,
  isRustxngTimeout,
  mapSearchResponse,
  parseRustxngBaseURL,
  type RustxngSearchOptions,
} from '../src/provider.ts'
import { MAX_TIMER_DELAY_MS } from '@kinetick-labs/kh-timeout'

let server: Server
let baseURL: string
let handler: (req: IncomingMessage, res: ServerResponse) => void

beforeEach(async () => {
  handler = (_req, res) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{"results":[]}') }
  server = createServer((req, res) => { handler(req, res) })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  baseURL = `http://127.0.0.1:${port}`
})

afterEach(async () => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  server.closeAllConnections()
  await new Promise<void>(resolve => server.close(() => { resolve() }))
})

function provider(overrides: Partial<RustxngSearchOptions> = {}): RustxngSearchProvider {
  const options: RustxngSearchOptions = { baseURL, timeoutMs: 2_000, ...overrides }
  return new RustxngSearchProvider(() => options)
}

function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

/** Await a rejection and return the Error with its optional `WebError` code. */
async function rejection(promise: Promise<unknown>): Promise<Error & { code?: unknown }> {
  try {
    await promise
  } catch (error) {
    if (error instanceof Error) return error
    throw new Error(`expected an Error rejection, got ${String(error)}`)
  }
  throw new Error('expected the promise to reject')
}

describe('configuration helpers', () => {
  it('defaults target the loopback RustXNG server', () => {
    expect(RUSTXNG_PROVIDER_ID).toBe('rustxng')
    expect(RUSTXNG_DEFAULT_BASE_URL).toBe('http://127.0.0.1:29483')
    expect(RUSTXNG_DEFAULT_TIMEOUT_MS).toBe(30_000)
    expect(RUSTXNG_MAX_RESULTS).toBe(200)
  })

  it('accepts plain http(s) bases and rejects unusable ones', () => {
    expect(parseRustxngBaseURL(RUSTXNG_DEFAULT_BASE_URL)?.href).toBe('http://127.0.0.1:29483/')
    expect(parseRustxngBaseURL('https://search.test/prefix/')?.pathname).toBe('/prefix/')
    for (const bad of [
      'not a url', 'ftp://search.test', 'http://user@search.test', 'http://user:pass@search.test',
      'http://search.test/?a=1', 'http://search.test/#frag',
    ]) expect(parseRustxngBaseURL(bad), bad).toBeUndefined()
  })

  it('accepts timeouts only inside the deadline range', () => {
    for (const good of [1, 1.5, 30_000, MAX_TIMER_DELAY_MS]) expect(isRustxngTimeout(good), String(good)).toBe(true)
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, MAX_TIMER_DELAY_MS + 1]) {
      expect(isRustxngTimeout(bad), String(bad)).toBe(false)
    }
  })
})

describe('mapSearchResponse', () => {
  it('maps titles, content excerpts and published dates in server order', () => {
    expect(mapSearchResponse({ results: [
      {
        title: 'A', url: 'https://a.test', content: 'snippet A', publishedDate: '2026-12-20T00:00:00Z',
        engines: ['startpage'], score: 1.5, category: 'general',
      },
      { title: 'B', url: 'https://b.test', content: '', publishedDate: null, engines: [] },
      { url: 'https://c.test' },
    ] })).toEqual({
      sources: [
        { url: 'https://a.test', title: 'A', snippet: 'snippet A', publishedAt: '2026-12-20T00:00:00Z' },
        { url: 'https://b.test', title: 'B' },
        { url: 'https://c.test' },
      ],
      truncated: false,
    })
  })

  it('accepts an empty search', () => {
    expect(mapSearchResponse({ results: [] })).toEqual({ sources: [], truncated: false })
  })

  it.each([
    null, undefined, 'text', [], {}, { results: null }, { results: {} }, { results: [null] }, { results: [[]] },
    { results: [{ url: '' }] }, { results: [{}] }, { results: [{ url: 1 }] },
    { results: [{ url: 'https://a.test', title: null }] },
    { results: [{ url: 'https://a.test', content: 1 }] },
    { results: [{ url: 'https://a.test', publishedDate: 1 }] },
  ])('rejects malformed response %j', (payload) => {
    expect(() => mapSearchResponse(payload)).toThrow(expect.objectContaining({ code: 'WEB_PROVIDER_ERROR' }))
  })
})

describe('RustxngSearchProvider availability', () => {
  it('is available with the defaults and with a valid base URL and timeout', () => {
    const p = new RustxngSearchProvider(() => ({ baseURL: RUSTXNG_DEFAULT_BASE_URL, timeoutMs: RUSTXNG_DEFAULT_TIMEOUT_MS }))
    expect([p.id, p.title, p.available()]).toEqual(['rustxng', 'RustXNG', true])
    expect(p.description.en).toMatch(/RustXNG/)
  })

  it('is unavailable when either option is invalid', () => {
    expect(provider({ baseURL: 'ftp://search.test' }).available()).toBe(false)
    expect(provider({ timeoutMs: 0 }).available()).toBe(false)
    expect(provider({ timeoutMs: MAX_TIMER_DELAY_MS + 1 }).available()).toBe(false)
  })
})

describe('RustxngSearchProvider.search', () => {
  it('rejects invalid configuration before any request', async () => {
    const baseError = await rejection(provider({ baseURL: 'not a url' }).search({ query: 'q' }))
    expect(baseError).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(baseError.message).toBe('web-rustxng.baseURL must be an http(s) URL without credentials, query, or fragment')
    const timeoutError = await rejection(provider({ timeoutMs: Number.NaN }).search({ query: 'q' }))
    expect(timeoutError).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(timeoutError.message).toBe(`web-rustxng.timeoutMs must be between 1 and ${MAX_TIMER_DELAY_MS}`)
  })

  it('queries /search with JSON output and maps the sources', async () => {
    let seen: IncomingMessage | undefined
    handler = (req, res) => {
      seen = req
      json(res, 200, { results: [{
        title: 'Rust', url: 'https://www.rust-lang.org/', content: 'A language.', publishedDate: '2026-01-02T03:04:05Z',
        engines: ['duckduckgo'], score: 3.2,
      }] })
    }
    const result = await provider({ baseURL: `${baseURL}/prefix/` }).search({ query: 'rust & xng', maxResults: 5 })
    expect(result).toEqual({ sources: [
      { url: 'https://www.rust-lang.org/', title: 'Rust', snippet: 'A language.', publishedAt: '2026-01-02T03:04:05Z' },
    ], truncated: false })
    expect(seen?.method).toBe('GET')
    expect(seen?.headers.accept).toBe('application/json')
    expect(seen?.headers['user-agent']).toBe('kinetick-harness/0.0.1')
    const url = new URL(seen?.url ?? '', baseURL)
    expect(url.pathname).toBe('/prefix/search')
    expect(url.searchParams.get('q')).toBe('rust & xng')
    expect(url.searchParams.get('format')).toBe('json')
    expect(url.searchParams.get('max_results')).toBe('5')
  })

  it.each([
    [undefined, null], [1_000, '200'], [RUSTXNG_MAX_RESULTS, '200'],
    [2.9, '2'], [0, null], [Number.NaN, null],
  ])('bounds maxResults %s as max_results=%s', async (maxResults, expected) => {
    let seenQuery: URLSearchParams | undefined
    handler = (req, res) => {
      seenQuery = new URL(req.url ?? '/', baseURL).searchParams
      json(res, 200, { results: [] })
    }
    const request = maxResults === undefined ? { query: 'q' } : { query: 'q', maxResults }
    await provider().search(request)
    expect(seenQuery?.get('max_results')).toBe(expected)
  })

  it('reports HTTP failures with structured JSON server errors', async () => {
    handler = (_req, res) => { json(res, 429, { error: 'rate limited by upstream engines', error_kind: 'upstream' }) }
    const error = await rejection(provider().search({ query: 'q' }))
    expect(error).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(error.message).toBe(
      `RustXNG search at ${baseURL}/search?q=q&format=json failed: HTTP 429: rate limited by upstream engines`,
    )
  })

  it('truncates and falls back to raw text for non-JSON or empty server error bodies', async () => {
    const at = `${baseURL}/search?q=q&format=json`
    handler = (_req, res) => { res.writeHead(502, { 'content-type': 'text/plain' }); res.end('x'.repeat(400)) }
    expect((await rejection(provider().search({ query: 'q' }))).message)
      .toBe(`RustXNG search at ${at} failed: HTTP 502: ${'x'.repeat(300)}…`)

    handler = (_req, res) => { json(res, 500, { error: '' }) }
    expect((await rejection(provider().search({ query: 'q' }))).message)
      .toBe(`RustXNG search at ${at} failed: HTTP 500: {"error":""}`)

    handler = (_req, res) => { res.writeHead(503); res.end('') }
    expect((await rejection(provider().search({ query: 'q' }))).message)
      .toBe(`RustXNG search at ${at} failed: HTTP 503`)
  })

  it('reports invalid JSON bodies and invalid response shapes with the endpoint', async () => {
    handler = (_req, res) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{not json') }
    const invalidJson = await rejection(provider().search({ query: 'q' }))
    expect(invalidJson).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(invalidJson.message).toContain(`${baseURL}/search?q=q&format=json returned invalid JSON: `)

    handler = (_req, res) => { json(res, 200, { unexpected: true }) }
    const shape = await rejection(provider().search({ query: 'q' }))
    expect(shape).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(shape.message).toBe(
      `RustXNG search at ${baseURL}/search?q=q&format=json: RustXNG returned an invalid search response body`,
    )
  })

  it('reports an unreachable RustXNG server with the endpoint and recovery guidance', async () => {
    const closed = createServer()
    await new Promise<void>(resolve => closed.listen(0, '127.0.0.1', resolve))
    const port = (closed.address() as AddressInfo).port
    await new Promise<void>(resolve => closed.close(() => { resolve() }))
    const error = await rejection(provider({ baseURL: `http://127.0.0.1:${port}` }).search({ query: 'q' }))
    expect(error).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(error.message).toContain('/search?q=q&format=json failed: ')
    expect(error.message).toContain(
      'Check that the RustXNG server is running and that web-rustxng.baseURL points at its base URL.',
    )
  })

  it('rejects redirects instead of following them', async () => {
    handler = (_req, res) => { res.writeHead(302, { location: '/elsewhere' }); res.end() }
    const error = await rejection(provider().search({ query: 'q' }))
    expect(error).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(error.message).toContain('/search?q=q&format=json failed: ')
  })

  it('classifies non-Error fetch rejections', async () => {
    const reason: unknown = 'socket closed'
    vi.stubGlobal('fetch', async () => { throw reason })
    const error = await rejection(provider().search({ query: 'q' }))
    expect(error).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(error.message).toContain('/search?q=q&format=json failed: socket closed.')
  })

  it('times out a slow RustXNG server with the configured budget', async () => {
    let requested = false
    handler = () => { requested = true /* never respond */ }
    const error = await rejection(provider({ timeoutMs: 40 }).search({ query: 'q' }))
    expect(error).toMatchObject({ code: 'WEB_PROVIDER_ERROR' })
    expect(error.message).toContain('timed out after 40 ms')
    expect(requested).toBe(true)
  })

  it('honors a caller signal aborted before the request starts', async () => {
    const controller = new AbortController()
    controller.abort()
    let requested = false
    handler = (_req, res) => { requested = true; json(res, 200, { results: [] }) }
    await expect(provider().search({ query: 'q' }, controller.signal)).rejects.toMatchObject({ code: 'WEB_ABORTED' })
    expect(requested).toBe(false)
  })

  it('honors a caller signal aborted while the request is in flight', async () => {
    handler = () => { /* never respond */ }
    const controller = new AbortController()
    setTimeout(() => { controller.abort() }, 30)
    await expect(provider({ timeoutMs: 5_000 }).search({ query: 'q' }, controller.signal))
      .rejects.toMatchObject({ code: 'WEB_ABORTED' })
  })
})
