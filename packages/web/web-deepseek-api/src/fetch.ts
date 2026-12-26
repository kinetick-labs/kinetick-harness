/**
 * Kinetick Fetch API provider: page Markdown through one direct request, without
 * a model request.
 * @module @kinetick-labs/kh-web-deepseek-api/fetch
 */
import type { WebFetchProvider, WebFetchRequest, WebFetchResult } from '@kinetick-labs/kh-web'
import { dispatchKinetickWeb, hasKinetickWebCredential, invalidResponse, isRecord, type KinetickWebAuth, type KinetickWebGuidance } from './transport.ts'

/** Stable id the Fetch API provider registers under in the fetch registry. */
export const DEEPSEEK_FETCH_API_PROVIDER_ID = 'deepseek-fetch-api'

/** Authentication and endpoint settings snapshotted for one fetch. */
export interface KinetickFetchApiOptions {
  /** Ordered authentication sources of the fetch, each bound to the Fetch endpoint its credential is sent to. */
  auth: KinetickWebAuth
  /** Settings that endpoint failures of the fetch name. */
  guidance: KinetickWebGuidance
}

/**
 * Fetch page Markdown through the Kinetick Fetch API. The API reports neither the
 * target's status nor a final URL, and it fails when the target yields no usable
 * content, so a success is the requested page retrieved with HTTP 200.
 */
export class KinetickFetchApiProvider implements WebFetchProvider {
  readonly id = DEEPSEEK_FETCH_API_PROVIDER_ID
  /** Picker description: what this provider suits and what it costs or cannot do. */
  readonly description: NonNullable<WebFetchProvider['description']> = {
    en: "Can't reach intranet or local addresses. Incurs charges, paid by the account or API key chosen under Billing.",
  }

  /** @param resolveOptions - the options for the NEXT fetch, read once at each fetch's entry. */
  constructor(private readonly resolveOptions: () => KinetickFetchApiOptions) {}

  available(): boolean {
    return hasKinetickWebCredential(this.resolveOptions().auth)
  }

  fetch(request: WebFetchRequest, signal?: AbortSignal): Promise<WebFetchResult> {
    const options = this.resolveOptions()
    return dispatchKinetickWeb(options.auth, {
      body: { url: request.url },
      decode: (payload): WebFetchResult => {
        if (!isRecord(payload) || typeof payload.content !== 'string') throw invalidResponse()
        return { url: request.url, statusCode: 200, body: { kind: 'text', content: payload.content }, truncated: false }
      },
      guidance: options.guidance,
    }, signal)
  }
}
