/**
 * Resolve the credential reference a remote Host carries into the secret the authentication
 * exchange needs. Keeping this decision out of `main.ts` lets the missing-secret branch be
 * tested without a running Electron app, and keeps the error free of the secret's value.
 */

import type { HostSecrets } from './secrets.ts'
import type { DesktopHostAttachTarget } from './desktop-hosts.ts'

/** Thrown when an entry declares a credential but the keychain has no usable secret. */
export class MissingHostCredentialError extends Error {
  /**
   * @param hostId - Registry id whose declared credential is missing.
   */
  constructor(readonly hostId: string) {
    super(`desktop host ${hostId} declares a credential that is not stored`)
    this.name = 'MissingHostCredentialError'
  }
}

/**
 * Resolve a Host's credential reference to its token.
 * @param target - Host being attached; the spawned Host carries no credential.
 * @param secrets - Encrypted store keyed by the same registry id.
 * @returns The stored token, or undefined for an entry without a credential reference.
 * @throws MissingHostCredentialError when the entry names a credential the store cannot read;
 *   the attach path turns that into `unavailable: authentication` rather than a crash.
 */
export async function resolveHostCredential(
  target: DesktopHostAttachTarget,
  secrets: HostSecrets,
): Promise<string | undefined> {
  if (target.credential === null) return undefined
  const secret = await secrets.read(target.hostId)
  if (secret === null) throw new MissingHostCredentialError(target.hostId)
  return secret
}

/**
 * Apply a Host's stored credential to obtain the browser cookie its requests use.
 * A `remote-cookie` entry verifies and reuses its cookie directly, so a Host restart does not
 * invalidate the desktop connection; a `device-token` entry exchanges its launch token and
 * returns the freshly issued cookie for the caller to retain.
 * @param target - Host being attached; the spawned Host carries no credential.
 * @param secrets - Encrypted store keyed by the host id.
 * @param exchange - Launch-token exchange returning the cookie header for a Host.
 * @param verifyCookie - Verifies that a stored cookie is accepted by the Host.
 * @returns The cookie header for requests forwarded to the Host.
 * @throws MissingHostCredentialError when the entry declares a credential the store cannot read.
 */
export async function authenticateHost(
  target: DesktopHostAttachTarget,
  secrets: HostSecrets,
  exchange: (url: string, secret?: string) => Promise<string>,
  verifyCookie: (url: string, cookie: string) => Promise<void>,
): Promise<string> {
  const credential = target.credential
  if (credential?.kind === 'remote-cookie') {
    const cookie = await secrets.read(target.hostId)
    if (cookie === null) throw new MissingHostCredentialError(target.hostId)
    await verifyCookie(target.origin, cookie)
    return cookie
  }
  return exchange(target.origin, await resolveHostCredential(target, secrets))
}
