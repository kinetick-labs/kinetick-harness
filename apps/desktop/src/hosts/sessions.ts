/** Host sessions the shell proxies to: one authorized origin and cookie per registered Host. */

import { normalizeHostOrigin } from './registry.ts'

/** @returns The origin of an absolute URL, or null when it cannot be parsed. */
function originOf(value: string): string | null {
  try {
    return new URL(value).origin
  } catch (_invalidUrl) {
    return null
  }
}

/** One Host the shell can proxy to, with the cookie that authorizes the shell on it. */
export interface HostSession {
  /** Registry id of the Host this session belongs to. */
  readonly hostId: string
  /** Normalized `http(s)://host[:port]` the shell forwards to. */
  readonly origin: string
  /**
   * Cookie header value the Host issued to the shell. Never logged, never sent
   * to another origin: {@link HostSessionTable.cookieFor} only returns it for
   * the exact origin it was registered with.
   */
  readonly cookie: string
  /**
   * True for a registered remote Host. Remote pages are served by the Host itself and carry their
   * own boot injections; the spawned Host uses the packaged page and desktop boot payload.
   */
  readonly remote?: boolean
}

/** Thrown when an operation names a Host that has no session. */
export class UnknownHostSessionError extends Error {
  /**
   * @param hostId - Identifier that had no session.
   */
  constructor(readonly hostId: string) {
    super(`no desktop host session for ${hostId}`)
    this.name = 'UnknownHostSessionError'
  }
}

/**
 * Proxy targets the shell redirects to, keyed by registry Host id. The table is
 * pure data: `main.ts` owns registration, activation, and the protocol handler.
 */
export class HostSessionTable {
  private readonly sessions = new Map<string, HostSession>()
  private activeSession: HostSession | null = null

  /**
   * Register or replace the session for its Host.
   * @param session - Session whose `origin` must already be normalized.
   * @throws TypeError when the origin is not a normalized `http(s)` origin.
   */
  register(session: HostSession): void {
    if (normalizeHostOrigin(session.origin) !== session.origin) {
      throw new TypeError(`desktop host session origin is not normalized: ${session.origin}`)
    }
    const wasActive = this.activeSession?.hostId === session.hostId
    this.sessions.set(session.hostId, session)
    if (this.activeSession === null || wasActive) this.activeSession = session
  }

  /**
   * Forget a Host's session, leaving the active Host unset when it was the one removed.
   * @param hostId - Identifier to forget; absent ids are ignored.
   */
  remove(hostId: string): void {
    this.sessions.delete(hostId)
    if (this.activeSession?.hostId === hostId) this.activeSession = null
  }

  /**
   * Point the proxy at a registered Host.
   * @param hostId - Host to make active.
   * @throws UnknownHostSessionError when the Host has no session.
   */
  activate(hostId: string): void {
    const session = this.sessions.get(hostId)
    if (session === undefined) throw new UnknownHostSessionError(hostId)
    this.activeSession = session
  }

  /** @returns The Host the proxy forwards to, or null when none is active. */
  active(): HostSession | null {
    return this.activeSession
  }

  /**
   * @param hostId - Host to look up.
   * @returns Its session, or null when the Host is not registered.
   */
  find(hostId: string): HostSession | null {
    return this.sessions.get(hostId) ?? null
  }

  /** @returns Registered Host ids in registration order. */
  ids(): readonly string[] {
    return [...this.sessions.keys()]
  }

  /**
   * @param url - Absolute URL the shell is about to forward to.
   * @returns The cookie valid for that URL's origin, or null when no Host owns it.
   */
  cookieFor(url: string): string | null {
    const origin = originOf(url)
    if (origin === null) return null
    for (const session of this.sessions.values()) {
      if (session.origin === origin) return session.cookie
    }
    return null
  }

  /**
   * Decide the header rewrite for a WebSocket upgrade aimed at the active Host.
   * @param requestUrl - Upgrade URL as the renderer requested it.
   * @returns The origin, cookie and same-origin marker to send upstream, or null
   *   when the URL does not target the active Host.
   */
  upgradeHeaders(requestUrl: string): { readonly origin: string; readonly cookie: string; readonly secFetchSite: 'same-origin' } | null {
    const session = this.active()
    if (session === null) return null
    if (originOf(requestUrl) !== session.origin) return null
    return { origin: session.origin, cookie: session.cookie, secFetchSite: 'same-origin' }
  }
}
