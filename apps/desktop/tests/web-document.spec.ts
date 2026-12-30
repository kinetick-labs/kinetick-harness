import { afterEach, expect, it, vi } from 'vitest'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { authenticateWebHost, forwardRemoteDocument, forwardWebRequest, removeLegacyHostCookies, serveWebDocument, verifyWebHostCookie } from '../src/web-document.ts'

const roots: string[] = []
afterEach(async () => {
  vi.unstubAllGlobals()
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })))
})

it('serves the Web entry and assets without starting or contacting a Host', async () => {
  const root = await mkdtemp(join(tmpdir(), 'desktop-web-'))
  roots.push(root)
  await mkdir(join(root, 'assets'))
  await writeFile(join(root, 'index.html'), '<html><head></head><body><script src="assets/entry.js"></script></body></html>')
  await writeFile(join(root, 'assets/entry.js'), 'globalThis.entryLoaded = true')
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const response = await serveWebDocument(new Request('kh-app://app/'), root)
  const html = await response.text()
  expect(html.indexOf('Promise.withResolvers()')).toBeLessThan(html.indexOf('assets/entry.js'))
  expect(await (await serveWebDocument(new Request('kh-app://app/assets/entry.js'), root)).text()).toContain('entryLoaded')
  expect(fetch).not.toHaveBeenCalled()
  expect((await serveWebDocument(new Request('kh-app://app/%2e%2e%2fprivate'), root)).status).toBe(403)
  expect((await serveWebDocument(new Request('kh-app://app/missing.js'), root)).status).toBe(404)
})


it('requires the Host authentication exchange and retains only its cookie value', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 303, headers: { 'set-cookie': 'session=owned; HttpOnly; SameSite=Strict' } }))
    .mockResolvedValueOnce(new Response(null, { status: 303, headers: { 'set-cookie': 'session=remote' } }))
    .mockResolvedValueOnce(new Response('unauthorized', { status: 401 }))
  vi.stubGlobal('fetch', fetch)
  expect(await authenticateWebHost('http://127.0.0.1:1234/?token=owned')).toBe('session=owned')
  expect(fetch.mock.calls[0]).toEqual(['http://127.0.0.1:1234/?token=owned', { redirect: 'manual' }])
  expect(await authenticateWebHost('https://spark.lab.ts.net', 'remote-token')).toBe('session=remote')
  expect(fetch.mock.calls[1]).toEqual(['https://spark.lab.ts.net', {
    redirect: 'manual', headers: { authorization: 'Bearer remote-token' },
  }])
  await expect(authenticateWebHost('http://127.0.0.1:1234/')).rejects.toThrow('authentication failed')
})

it('verifies a stored browser cookie without exchanging a token', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response('index', { status: 200 }))
    .mockResolvedValueOnce(new Response('unauthorized', { status: 401 }))
  vi.stubGlobal('fetch', fetch)
  await expect(verifyWebHostCookie('http://100.101.50.16:3080', 'kh-auth-abc=value')).resolves.toBeUndefined()
  expect(fetch.mock.calls[0]).toEqual(['http://100.101.50.16:3080', {
    redirect: 'manual', headers: { cookie: 'kh-auth-abc=value' },
  }])
  await expect(verifyWebHostCookie('http://100.101.50.16:3080', 'kh-auth-abc=expired'))
    .rejects.toThrow('authentication failed')
})

it('forwards upload bytes and cancellation with Host credentials while keeping the response streaming', async () => {
  const body = new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode('stream')); controller.close() } })
  const fetch = vi.fn().mockResolvedValue(new Response(body, { headers: { 'content-encoding': 'gzip', 'set-cookie': 'private' } }))
  vi.stubGlobal('fetch', fetch)
  const request = new Request('kh-app://app/api/upload?name=file', {
    method: 'POST', body: 'upload bytes',
    headers: { origin: 'kh-app://app', cookie: 'untrusted', host: 'untrusted', 'sec-fetch-site': 'cross-site', accept: 'text/plain' },
  })
  const response = await forwardWebRequest(request, 'http://127.0.0.1:1234/', 'kh-desktop-session=owned')
  const [target, init] = fetch.mock.calls[0] as [URL, RequestInit]
  expect(target.href).toBe('http://127.0.0.1:1234/api/upload?name=file')
  expect(new Headers(init.headers).get('cookie')).toBe('kh-desktop-session=owned')
  for (const name of ['origin', 'host', 'sec-fetch-site']) expect(new Headers(init.headers).get(name)).toBeNull()
  expect(new Headers(init.headers).get('accept')).toBe('text/plain')
  expect(request.headers.get('cookie')).toBe('untrusted')
  expect(init.signal).toBe(request.signal)
  expect(init.body).toBe(request.body)
  expect(response.headers.get('set-cookie')).toBeNull()
  expect(response.headers.get('content-encoding')).toBeNull()
  expect(await response.text()).toBe('stream')
})

it('drops connection-level headers the Host wrote for its own transport', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response('body', { headers: {
    'transfer-encoding': 'chunked', connection: 'keep-alive', 'keep-alive': 'timeout=5', trailer: 'x', te: 'trailers',
    'content-type': 'text/plain', 'cache-control': 'no-cache', etag: '"1"',
  } }))
  vi.stubGlobal('fetch', fetch)
  const response = await forwardWebRequest(new Request('kh-app://app/api/read'), 'http://127.0.0.1:1234/', 'session=owned')
  for (const name of ['transfer-encoding', 'connection', 'keep-alive', 'trailer', 'te']) expect(response.headers.get(name)).toBeNull()
  expect(response.headers.get('content-type')).toBe('text/plain')
  expect(response.headers.get('cache-control')).toBe('no-cache')
  expect(response.headers.get('etag')).toBe('"1"')
})

it('replaces the immutable cache header of plugin bundles with no-store and leaves other routes alone', async () => {
  const immutable = 'public, max-age=31536000, immutable'
  const fetch = vi.fn().mockImplementation(async () => new Response('js', { headers: { 'cache-control': immutable } }))
  vi.stubGlobal('fetch', fetch)
  const bundle = await forwardWebRequest(new Request('kh-app://app/plugins/??a/client.js&rev=1'), 'http://127.0.0.1:1234/', 'c')
  expect(bundle.headers.get('cache-control')).toBe('no-store')
  const chunk = await forwardWebRequest(new Request('kh-app://app/plugins/a/client.x.js?rev=1'), 'http://127.0.0.1:1234/', 'c')
  expect(chunk.headers.get('cache-control')).toBe('no-store')
  const asset = await forwardWebRequest(new Request('kh-app://app/api/plugins/list'), 'http://127.0.0.1:1234/', 'c')
  expect(asset.headers.get('cache-control')).toBe(immutable)
})

it('refuses another page origin without forwarding its request', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const response = await forwardWebRequest(new Request('kh-app://app/api/read', { headers: { origin: 'https://other.example' } }), 'http://127.0.0.1:1234/', 'session=owned')
  expect(response.status).toBe(403)
  expect(fetch).not.toHaveBeenCalled()
})

it('removes only legacy Host authentication cookies for the Host hostname', async () => {
  const removed: [string, string][] = []
  const cookies = {
    get: vi.fn(async () => [{ name: 'kh-auth-old' }, { name: 'other-app' }, { name: 'kh-auth-older' }]),
    remove: vi.fn(async (url: string, name: string) => { removed.push([url, name]) }),
  }
  await removeLegacyHostCookies(cookies, 'http://127.0.0.1:1234/?token=secret')
  expect(cookies.get).toHaveBeenCalledExactlyOnceWith({ url: 'http://127.0.0.1:1234' })
  expect(removed).toEqual([['http://127.0.0.1:1234', 'kh-auth-old'], ['http://127.0.0.1:1234', 'kh-auth-older']])
})

it('keeps the desktop boot gate pending for a remote Host document and leaves other responses alone', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  fetch.mockResolvedValueOnce(new Response(
    '<html><head></head><body><script>(globalThis.__KH_BOOT_READY__ ??= Promise.withResolvers()).resolve()</script></body></html>',
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  ))
  const response = await forwardRemoteDocument(new Request('kh-app://app/'), 'http://100.101.50.16:3080', 'kh-desktop-session=remote')
  const html = await response.text()
  expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8')
  expect(html).toContain('globalThis.__KH_BOOT_READY__ = Promise.withResolvers()')
  expect(html).not.toContain('.resolve()')
  fetch.mockResolvedValueOnce(new Response('<html><head></head><body></body></html>', { headers: { 'content-type': 'text/html' } }))
  const fallback = await forwardRemoteDocument(new Request('kh-app://app/index.html'), 'http://100.101.50.16:3080', 'c')
  const fallbackHtml = await fallback.text()
  expect(fallbackHtml.indexOf('__KH_BOOT_READY__')).toBeLessThan(fallbackHtml.indexOf('<body>'))
  fetch.mockResolvedValueOnce(new Response('{"ok":true}', { headers: { 'content-type': 'application/json' } }))
  const json = await forwardRemoteDocument(new Request('kh-app://app/api/read'), 'http://100.101.50.16:3080', 'c')
  expect(await json.json()).toEqual({ ok: true })
  fetch.mockResolvedValueOnce(new Response('<html>unauthorized</html>', { status: 401, headers: { 'content-type': 'text/html' } }))
  const denied = await forwardRemoteDocument(new Request('kh-app://app/'), 'http://100.101.50.16:3080', 'c')
  expect(denied.status).toBe(401)
  expect(await denied.text()).toBe('<html>unauthorized</html>')
})
