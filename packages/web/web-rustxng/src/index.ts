/**
 * Mounts the self-hosted RustXNG search provider on `ctx.web`. The plugin is
 * credential-free: it adds the `rustxng` provider to the search picker, selects
 * it through `web.searchProvider: rustxng`, and appends `/search` to the
 * configured base URL for each query.
 * @module @kinetick-labs/kh-web-rustxng
 */
import type { Context, Volatile } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type {} from '@kinetick-labs/kh-web'
import {
  RUSTXNG_DEFAULT_BASE_URL,
  RUSTXNG_DEFAULT_TIMEOUT_MS,
  RUSTXNG_PROVIDER_ID,
  RustxngSearchProvider,
} from './provider.ts'

/** Cordis plugin name shown in loader diagnostics. */
export const name = 'web-rustxng'

/** The web seam this provider registers into. */
export const inject = ['web']

/** Plugin config: where the RustXNG server is and how long one search may take. */
export interface Config {
  /** RustXNG HTTP base URL without `/search`; invalid values make the provider unavailable. */
  baseURL: Volatile<string>
  /** Per-search HTTP timeout in milliseconds; invalid values make the provider unavailable. */
  timeoutMs: Volatile<number>
}

export const Config = z.object({
  baseURL: z.string().default(RUSTXNG_DEFAULT_BASE_URL).volatile(),
  timeoutMs: z.number().default(RUSTXNG_DEFAULT_TIMEOUT_MS).volatile(),
})

/**
 * Register the RustXNG search provider with `ctx.web`.
 * @param ctx - plugin context carrying the web seam.
 * @param config - validated base URL and timeout (read per operation).
 */
export function apply(ctx: Context, config: Config): void {
  const provider = new RustxngSearchProvider(() => ({
    baseURL: config.baseURL.get(),
    timeoutMs: config.timeoutMs.get(),
  }))
  ctx.web.registerSearchProvider({
    id: RUSTXNG_PROVIDER_ID,
    title: provider.title,
    description: provider.description,
    available: () => provider.available(),
    search: (request, signal) => provider.search(request, signal),
  })
}
