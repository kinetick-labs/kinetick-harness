/**
 * Normalized search through a running RustXNG instance. The provider is
 * credential-free, validates its own configuration, and reports every transport,
 * HTTP, or response-shape failure as a `WebError` naming the configured endpoint.
 */
import { WebError } from '@kinetick-labs/kh-web'
import type { WebSearchProvider, WebSearchRequest, WebSearchResult, WebSearchSource } from '@kinetick-labs/kh-web'
import { MAX_TIMER_DELAY_MS, deadline, timeoutOf } from '@kinetick-labs/kh-timeout'

/** Provider id registered with `ctx.web`; `web.searchProvider: rustxng` selects it. */
export const RUSTXNG_PROVIDER_ID = 'rustxng'
/** Default RustXNG HTTP base: the server's default loopback bind, without `/search`. */
export const RUSTXNG_DEFAULT_BASE_URL = 'http://127.0.0.1:29483'
/** Default per-search HTTP timeout in milliseconds. */
export const RUSTXNG_DEFAULT_TIMEOUT_MS = 30_000
/** RustXNG's `max_results` upper bound; larger request bounds are capped here. */
export const RUSTXNG_MAX_RESULTS = 200
/** Deadline reason identifying this provider's own timeout on the derived abort signal. */
const RUSTXNG_TIMEOUT_REASON = 'WEB_RUSTXNG_TIMEOUT'
/** Product `User-Agent` sent on every RustXNG request. */
const USER_AGENT = 'kinetick-harness/0.0.1'
/** Maximum characters of server error text shown in a failure message. */
const ERROR_DETAIL_MAX_CHARS = 300

/** Resolved provider settings (the plugin's schemastery Config supplies defaults). */
export interface RustxngSearchOptions {
  /** RustXNG HTTP base URL, without `/search`. */
  baseURL: string
  /** Per-search HTTP timeout in milliseconds. */
  timeoutMs: number
}

/**
 * Parse and validate a RustXNG base URL. Returns undefined for anything that is
 * not a plain HTTP(S) base without credentials, query, or fragment.
 * @param value - configured base URL.
 * @returns the parsed base URL, or undefined when it cannot be used.
 */
export function parseRustxngBaseURL(value: string): URL | undefined {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return undefined
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return undefined
  if (url.username !== '' || url.password !== '') return undefined
  if (url.search !== '' || url.hash !== '') return undefined
  return url
}

/**
 * Whether a configured timeout is usable by the deadline helper.
 * @param timeoutMs - configured timeout.
 * @returns true for numbers in `1..MAX_TIMER_DELAY_MS`.
 */
export function isRustxngTimeout(timeoutMs: number): boolean {
  return Number.isFinite(timeoutMs) && timeoutMs >= 1 && timeoutMs <= MAX_TIMER_DELAY_MS
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function invalidResponse(): WebError {
  return new WebError('RustXNG returned an invalid search response body', 'WEB_PROVIDER_ERROR')
}

/**
 * Map a decoded RustXNG `/search?format=json` payload into a seam search result.
 * The payload must be an object with a `results` array of entries carrying a
 * non-empty string `url`; optional `title`, `content`, and `publishedDate` must
 * be strings (or null) and are kept only when non-empty. RustXNG produces no
 * generated answer text.
 * @param payload - decoded JSON response body.
 * @returns normalized sources in RustXNG's order.
 */
export function mapSearchResponse(payload: unknown): WebSearchResult {
  if (!isRecord(payload) || !Array.isArray(payload.results)) throw invalidResponse()
  const sources: WebSearchSource[] = []
  for (const item of payload.results) {
    if (!isRecord(item)) throw invalidResponse()
    const { url, title, content, publishedDate } = item
    if (typeof url !== 'string' || url.length === 0) throw invalidResponse()
    if (title !== undefined && typeof title !== 'string') throw invalidResponse()
    if (content !== undefined && content !== null && typeof content !== 'string') throw invalidResponse()
    if (publishedDate !== undefined && publishedDate !== null && typeof publishedDate !== 'string') throw invalidResponse()
    const source: { url: string; title?: string; snippet?: string; publishedAt?: string } = { url }
    if (typeof title === 'string' && title.length > 0) source.title = title
    if (typeof content === 'string' && content.length > 0) source.snippet = content
    if (typeof publishedDate === 'string' && publishedDate.length > 0) source.publishedAt = publishedDate
    sources.push(source)
  }
  return { sources, truncated: false }
}

function buildSearchEndpoint(base: URL, request: WebSearchRequest): URL {
  const endpoint = new URL(base.href)
  endpoint.pathname = `${endpoint.pathname.replace(/\/+$/u, '')}/search`
  endpoint.searchParams.set('q', request.query)
  endpoint.searchParams.set('format', 'json')
  const maxResults = request.maxResults
  if (maxResults !== undefined && Number.isFinite(maxResults) && maxResults >= 1) {
    endpoint.searchParams.set('max_results', String(Math.min(RUSTXNG_MAX_RESULTS, Math.floor(maxResults))))
  }
  return endpoint
}

function truncate(text: string, maxChars: number): string {
  return text.length <= maxChars ? text : `${text.slice(0, maxChars)}…`
}

function errorDetail(body: string): string {
  const trimmed = body.trim()
  if (trimmed.length === 0) return ''
  let decoded: unknown
  try {
    decoded = JSON.parse(trimmed)
  } catch {
    // Not JSON; report the raw text.
    return `: ${truncate(trimmed, ERROR_DETAIL_MAX_CHARS)}`
  }
  if (isRecord(decoded) && typeof decoded.error === 'string' && decoded.error.length > 0) {
    return `: ${truncate(decoded.error, ERROR_DETAIL_MAX_CHARS)}`
  }
  return `: ${truncate(trimmed, ERROR_DETAIL_MAX_CHARS)}`
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function isAborted(signal: AbortSignal | undefined): boolean {
  return signal?.aborted === true
}

const RUSTXNG_DESCRIPTION = {
  en: 'Free and needs no API key; searches through a self-hosted RustXNG metasearch server, so result quality and engine policy follow that server.',
  zh: '免费且无需 API 密钥；通过自托管的 RustXNG 元搜索服务器搜索，结果质量和引擎策略取决于该服务器。',
  ja: '無料で API キー不要。セルフホストの RustXNG メタサーチサーバー経由で検索するため、結果の品質とエンジンの方針はそのサーバーに従います。',
  es: 'Gratuito y no requiere clave de API; busca a través de un servidor de metabúsqueda RustXNG autoalojado, así que la calidad de los resultados y la política de motores dependen de ese servidor.',
  fr: 'Gratuit et sans clé d’API ; recherche via un serveur de métarecherche RustXNG auto-hébergé, donc la qualité des résultats et la politique des moteurs suivent ce serveur.',
  de: 'Kostenlos und ohne API-Schlüssel; sucht über einen selbst gehosteten RustXNG-Metasuchserver, daher richten sich Ergebnisqualität und Engine-Richtlinie nach diesem Server.',
  ru: 'Бесплатно и без API-ключа; поиск идёт через самостоятельно размещённый метапоисковый сервер RustXNG, поэтому качество результатов и политика движков зависят от этого сервера.',
  pt: 'Gratuito e sem chave de API; pesquisa através de um servidor de metabusca RustXNG auto-hospedado, portanto a qualidade dos resultados e a política dos mecanismos seguem esse servidor.',
} as const

/** Normalized search through a running RustXNG instance. */
export class RustxngSearchProvider implements WebSearchProvider {
  /** Provider id shown in selection diagnostics. */
  readonly id = RUSTXNG_PROVIDER_ID
  /** Display name for provider pickers. */
  readonly title = 'RustXNG'
  /** Picker description: what this provider suits and what it costs or cannot do. */
  readonly description = RUSTXNG_DESCRIPTION

  private readonly options: () => RustxngSearchOptions

  /**
   * @param options - returns the current resolved settings; called per operation so
   * saved configuration changes apply without remounting the plugin.
   */
  constructor(options: () => RustxngSearchOptions) {
    this.options = options
  }

  /** Cheap local check: the configured base URL and timeout must be usable. */
  available(): boolean {
    const current = this.options()
    return parseRustxngBaseURL(current.baseURL) !== undefined && isRustxngTimeout(current.timeoutMs)
  }

  /**
   * Run one RustXNG search.
   * @param request - the seam search request; `query` and optional `maxResults`.
   * @param signal - optional caller cancellation.
   * @returns normalized sources from the RustXNG JSON response.
   */
  async search(request: WebSearchRequest, signal?: AbortSignal): Promise<WebSearchResult> {
    const current = this.options()
    const base = parseRustxngBaseURL(current.baseURL)
    if (base === undefined) {
      throw new WebError('web-rustxng.baseURL must be an http(s) URL without credentials, query, or fragment', 'WEB_PROVIDER_ERROR')
    }
    if (!isRustxngTimeout(current.timeoutMs)) {
      throw new WebError(`web-rustxng.timeoutMs must be between 1 and ${MAX_TIMER_DELAY_MS}`, 'WEB_PROVIDER_ERROR')
    }
    if (isAborted(signal)) throw new WebError('web search aborted', 'WEB_ABORTED')
    const endpoint = buildSearchEndpoint(base, request)
    using d = deadline(signal, current.timeoutMs, RUSTXNG_TIMEOUT_REASON)
    let body: string
    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        redirect: 'error',
        headers: { accept: 'application/json', 'user-agent': USER_AGENT },
        signal: d.signal,
      })
      body = await response.text()
      if (!response.ok) {
        throw new WebError(`RustXNG search at ${endpoint.href} failed: HTTP ${response.status}${errorDetail(body)}`, 'WEB_PROVIDER_ERROR')
      }
    } catch (error) {
      if (error instanceof WebError) throw error
      const timeout = timeoutOf(d.signal, RUSTXNG_TIMEOUT_REASON)
      if (timeout !== undefined) {
        throw new WebError(
          `RustXNG search at ${endpoint.href} timed out after ${current.timeoutMs} ms. Check that the RustXNG server is running and responsive.`,
          'WEB_PROVIDER_ERROR',
          { cause: error },
        )
      }
      if (isAborted(signal)) throw new WebError('web search aborted', 'WEB_ABORTED', { cause: error })
      throw new WebError(
        `RustXNG search at ${endpoint.href} failed: ${errorMessage(error)}. Check that the RustXNG server is running and that web-rustxng.baseURL points at its base URL.`,
        'WEB_PROVIDER_ERROR',
        { cause: error },
      )
    }
    let payload: unknown
    try {
      payload = JSON.parse(body)
    } catch (error) {
      throw new WebError(`RustXNG search at ${endpoint.href} returned invalid JSON: ${errorMessage(error)}`, 'WEB_PROVIDER_ERROR', { cause: error })
    }
    try {
      return mapSearchResponse(payload)
    } catch (error) {
      throw new WebError(`RustXNG search at ${endpoint.href}: ${errorMessage(error)}`, 'WEB_PROVIDER_ERROR', { cause: error })
    }
  }
}
