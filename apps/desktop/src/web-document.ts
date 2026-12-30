/** Local Web document and authenticated HTTP forwarding for the application window. */
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const MIME: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon',
}
const BOOT = '<script>globalThis.__KH_BOOT_READY__ = Promise.withResolvers()</script>'

/**
 * Read an application-owned static asset; the index waits for asynchronous Host injections.
 * @param request - Local application request.
 * @param root - Packaged Web dist directory.
 * @returns Static response, or a missing/invalid path response.
 */
export async function serveWebDocument(request: Request, root: string): Promise<Response> {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
  const url = new URL(request.url)
  let pathname: string
  try { pathname = decodeURIComponent(url.pathname) } catch { return new Response(null, { status: 400 }) }
  const target = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname))
  const directory = resolve(root)
  if (!target.startsWith(directory + sep)) return new Response(null, { status: 403 })
  let body: Buffer
  try { body = await readFile(target) } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Response(null, { status: 404 })
    throw error
  }
  const content = pathname === '/' || pathname === '/index.html'
    ? body.toString().replace('<head>', '<head>' + BOOT) : new Uint8Array(body)
  return new Response(request.method === 'HEAD' ? null : content, {
    headers: { 'content-type': MIME[extname(target)] ?? 'application/octet-stream' },
  })
}

/** Cookie store operations used to remove legacy Host authentication cookies. */
export interface HostCookieStore {
  get(filter: { url: string }): Promise<readonly { readonly name: string }[]>
  remove(url: string, name: string): Promise<void>
}

/**
 * Remove every `kh-auth-*` cookie that earlier releases left in a cookie store for the Host's hostname.
 * Cookies ignore ports, so cookies from earlier random-port Hosts would otherwise travel with every
 * request to that hostname until they expire.
 * @param cookies - Electron session cookie store.
 * @param url - Host URL; cookies for its hostname on every port are removed.
 */
export async function removeLegacyHostCookies(cookies: HostCookieStore, url: string): Promise<void> {
  const origin = new URL(url).origin
  for (const { name } of await cookies.get({ url: origin })) {
    if (name.startsWith('kh-auth-')) await cookies.remove(origin, name)
  }
}

/**
 * Exchange the Host launch URL for an authority-bound browser cookie.
 * @param url - Authenticated URL reported by the owned Host process, or a remote origin.
 * @param secret - Bearer token for a token-protected remote Host; omitted for the spawned Host.
 * @returns Cookie header for requests forwarded to that Host.
 */
export async function authenticateWebHost(url: string, secret?: string): Promise<string> {
  const response = await fetch(url, {
    redirect: 'manual',
    ...(secret === undefined ? {} : { headers: { authorization: `Bearer ${secret}` } }),
  })
  const cookie = response.headers.get('set-cookie')
  await response.body?.cancel()
  if (response.status !== 303 || cookie === null) throw new Error('Desktop Host authentication failed')
  const end = cookie.indexOf(';')
  return end < 0 ? cookie : cookie.slice(0, end)
}

/**
 * Verify a previously issued browser cookie is still accepted by the Host, so a stored
 * session can reconnect after the Host restarts without re-entering its launch token.
 * @param url - Remote Host origin.
 * @param cookie - Stored cookie header value.
 * @returns Completion when the Host serves the index with that cookie.
 * @throws Error when the Host refuses the cookie or answers unexpectedly.
 */
export async function verifyWebHostCookie(url: string, cookie: string): Promise<void> {
  const response = await fetch(url, { redirect: 'manual', headers: { cookie } })
  await response.body?.cancel()
  if (response.status !== 200) {
    throw /* plain-error: A refused stored cookie is a sign-in failure. */ new Error('Desktop Host authentication failed')
  }
}

/**
 * Response headers not relayed to the renderer. `set-cookie` would hand the
 * Host's authentication cookie to the page's cookie jar, which the shell owns
 * instead; the rest describe the Node `fetch` connection (its encoding, length,
 * and hop-by-hop transport), which Chromium never sees.
 */
const WITHHELD_RESPONSE_HEADERS = [
  'set-cookie',
  'content-encoding', 'content-length',
  'transfer-encoding', 'connection', 'keep-alive', 'te', 'trailer', 'upgrade', 'proxy-authenticate', 'proxy-authorization',
]

/** Host routes whose responses carry immutable cache headers keyed by a per-process revision. */
const PLUGIN_BUNDLE_PATH = /^\/plugins\//u

/**
 * Forward local application requests to its authenticated Host, preserving streaming and cancellation.
 * Plugin bundle responses lose their `cache-control` for `no-store`: the Host marks them immutable
 * under a revision that changes every launch, so Chromium's disk cache would only accumulate bundles
 * no later launch can reuse.
 * @param request - Request from the application origin.
 * @param host - Owned Host URL.
 * @param cookie - Desktop-private credential carried in the Cookie header for the owned Host.
 * @returns Host response without connection-level headers.
 */
export async function forwardWebRequest(request: Request, host: string, cookie: string): Promise<Response> {
  const source = new URL(request.url)
  const origin = request.headers.get('origin')
  if (origin !== null && origin !== 'kh-app://app') return new Response(null, { status: 403 })
  const target = new URL(host)
  target.pathname = source.pathname
  target.search = source.search
  const headers = new Headers(request.headers)
  for (const name of ['host', 'origin', 'cookie', 'sec-fetch-site']) headers.delete(name)
  headers.set('cookie', cookie)
  const init = { method: request.method, headers, body: request.body, signal: request.signal, duplex: 'half', redirect: 'manual' as const }
  const response = await fetch(target, init)
  const outgoing = new Headers(response.headers)
  for (const name of WITHHELD_RESPONSE_HEADERS) outgoing.delete(name)
  if (PLUGIN_BUNDLE_PATH.test(source.pathname)) outgoing.set('cache-control', 'no-store')
  return new Response(response.body, { status: response.status, headers: outgoing })
}

/** The served tail that settles boot readiness while the Host document parses. */
const SERVED_BOOT_READY = '(globalThis.__KH_BOOT_READY__ ??= Promise.withResolvers()).resolve()'
/** The pending gate the desktop bootstrap resolves once it has published the remote origin. */
const DESKTOP_BOOT_GATE = 'globalThis.__KH_BOOT_READY__ = Promise.withResolvers()'

/**
 * Forward a remote Host application document with desktop-owned boot readiness.
 * The served page settles `__KH_BOOT_READY__` while parsing, before the preload can publish the
 * remote stream origin; keeping the gate pending makes the entry wait for `desktop.ready()`.
 * Non-document and non-200 responses pass through untouched.
 * @param request - Request from the application origin.
 * @param host - Active remote Host origin.
 * @param cookie - Desktop-private credential carried in the Cookie header for that Host.
 * @returns Host response whose HTML waits for the desktop boot handshake.
 */
export async function forwardRemoteDocument(request: Request, host: string, cookie: string): Promise<Response> {
  const response = await forwardWebRequest(request, host, cookie)
  const contentType = response.headers.get('content-type') ?? ''
  if (request.method !== 'GET' || response.status !== 200 || !contentType.includes('text/html')) return response
  const html = await response.text()
  let prepared = html
  if (html.includes(SERVED_BOOT_READY)) {
    prepared = html.replaceAll(SERVED_BOOT_READY, DESKTOP_BOOT_GATE)
  } else if (!html.includes('__KH_BOOT_READY__')) {
    const script = `<script>${DESKTOP_BOOT_GATE}</script>`
    const head = /<head(?:\s[^>]*)?>/iu.exec(html)
    prepared = head === null ? script + html
      : html.slice(0, head.index + head[0].length) + script + html.slice(head.index + head[0].length)
  }
  return new Response(prepared, { status: response.status, headers: response.headers })
}
