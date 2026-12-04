/** Device-local multi-host registry: validated document, origin normalization, and attach policy. */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { writeFileAtomic } from '@kinetick-labs/kh-atomic-write'

/** Schema version written and accepted by this shell. */
export const DESKTOP_HOSTS_VERSION = '1' as const

/** 1–64 chars, `[a-z0-9]` first, then `[a-z0-9-]`. */
export type HostId = string

/** Reference to a secret held in the shell keychain; never the secret itself. */
export interface HostCredentialRef {
  /** `device-token` for a bearer token, `remote-cookie` for a Remote browser cookie. */
  readonly kind: 'device-token' | 'remote-cookie'
  /** Key of the secret in the shell keychain; never the secret. 1–64 chars. */
  readonly ref: string
}

/** The Host this shell spawns as its own child process. */
export interface LocalHostEntry {
  readonly id: HostId
  readonly kind: 'local'
  /** 1–80 chars. */
  readonly label: string
  /** Absolute path of the runtime the shell spawns. */
  readonly runtimeDir: string
  /** ISO 8601 instant, when recorded. */
  readonly lastUsedAt?: string
}

/** A Host reached over the network; never spawned by the shell. */
export interface RemoteHostEntry {
  readonly id: HostId
  readonly kind: 'remote'
  /** 1–80 chars. */
  readonly label: string
  /** Normalized origin from {@link normalizeHostOrigin}. */
  readonly origin: string
  /** Secret reference for the sign-in flow. */
  readonly credential: HostCredentialRef
  /** True means an `http` origin is refused at attach time. */
  readonly requireTls: boolean
  /** Non-empty, ≤ 200 chars, or null: pinned self-signed certificate fingerprint. */
  readonly certificateFingerprint: string | null
  /** ISO 8601 instant, when recorded. */
  readonly lastSeenAt?: string
  /** Positive integer protocol version, when known. */
  readonly protocolVersion?: number
}

/** One registered Host. */
export type DesktopHostEntry = LocalHostEntry | RemoteHostEntry

/** The validated `desktop/hosts.json` document owned by the shell. */
export interface DesktopHostsDocument {
  readonly version: typeof DESKTOP_HOSTS_VERSION
  readonly hosts: readonly DesktopHostEntry[]
  /** The Host prompts and approvals act on, or null when unset or unknown. */
  readonly activeHostId: HostId | null
  /** Tabs restored at launch, filtered to known ids in order. */
  readonly openHostIds: readonly HostId[]
}

/** Why a document could not be read, validated, or written. */
export type DesktopHostsProblem =
  | { readonly kind: 'read' }
  | { readonly kind: 'invalid'; readonly reason: 'json' | 'structure' | 'version' }
  | { readonly kind: 'invalid'; readonly reason: 'duplicate'; readonly field: 'id' | 'origin' }
  | { readonly kind: 'write'; readonly operation: 'save'; readonly effect: 'unchanged' | 'unknown' | 'written' }

/** The file-level failure {@link DesktopHostsFile} methods reject with. */
export class DesktopHostsFileError extends Error {
  /**
   * @param problem - Structured cause, never the file's contents.
   * @param path - Registry file path the operation failed on.
   * @param options - Standard `Error` options such as `cause`.
   */
  constructor(readonly problem: DesktopHostsProblem, readonly path: string, options?: ErrorOptions) {
    super(describeDesktopHostsProblem(problem), options)
    this.name = 'DesktopHostsFileError'
  }
}

/** Message for a {@link DesktopHostsFileError}; mentions only the problem, never file contents. */
function describeDesktopHostsProblem(problem: DesktopHostsProblem): string {
  if (problem.kind === 'read') return 'desktop hosts registry could not be read'
  return `desktop hosts registry ${problem.kind === 'write' ? 'write' : 'validation'} failed`
}

const HOST_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/
const HOST_ORIGIN_MAX_CHARS = 2048
const HOST_FINGERPRINT_MAX_CHARS = 200
const HOST_LABEL_MAX_CHARS = 80
const HOST_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/
const HOST_HOSTNAME_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/
const HOST_IPV6_BRACKET_PATTERN = /^\[[0-9a-z:.]+\]$/
const HOST_LOOPBACK_HOSTNAMES: ReadonlySet<string> = new Set(['localhost', 'localhost.'])
const HOST_SCHEME_PATTERN = /^https?:$/

/**
 * Normalize an origin to `http(s)://host[:port]` with no credentials, path,
 * query, or hash; the host is lowercased and a default port is removed.
 * @param value - User or network input.
 * @returns The normalized origin, or null when `value` is not exactly one.
 */
export function normalizeHostOrigin(value: string): string | null {
  if (value.length === 0 || value.length > HOST_ORIGIN_MAX_CHARS) return null
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (!HOST_SCHEME_PATTERN.test(url.protocol)) return null
  if (url.username !== '' || url.password !== '') return null
  if (url.pathname !== '/' || url.search !== '' || url.hash !== '') return null
  if (!isPlausibleHostname(url.hostname)) return null
  return url.origin
}

/** Whether a parsed URL hostname names a plausible DNS/ASCII host or IP literal. */
function isPlausibleHostname(hostname: string): boolean {
  if (HOST_IPV6_BRACKET_PATTERN.test(hostname)) return hostname !== '[]' && hostname.length > 2
  const labels = hostname.split('.')
  if (hostname.length === 0 || labels.some(label => !HOST_HOSTNAME_LABEL_PATTERN.test(label))) return false
  return hostname.length <= 253
}

/**
 * Whether `hostname` names this machine by loopback address or localhost name.
 * @param hostname - A URL hostname, or `::1` without brackets.
 * @returns True for `127.0.0.1`, `[::1]` (any spelling) and `localhost`.
 */
export function isLoopbackHostname(hostname: string): boolean {
  if (hostname === '127.0.0.1') return true
  const lower = hostname.toLowerCase()
  const bare = HOST_IPV6_BRACKET_PATTERN.test(lower) ? lower.slice(1, -1) : lower
  return bare === '::1' || HOST_LOOPBACK_HOSTNAMES.has(bare)
}

/**
 * Whether a candidate origin exactly matches a remote entry's registered
 * origin, with `https:` always allowed and `http:` only for a loopback host
 * on an entry that tolerates plain HTTP.
 * @param entry - Registry entry the attach targets.
 * @param candidate - User or network input, normalized before the comparison.
 * @returns True when the attach is permitted.
 */
export function isAllowedAttachOrigin(entry: RemoteHostEntry, candidate: string): boolean {
  const normalized = normalizeHostOrigin(candidate)
  if (normalized === null || normalized !== entry.origin) return false
  const origin = new URL(entry.origin)
  if (origin.protocol === 'https:') return true
  if (entry.requireTls) return false
  return isLoopbackHostname(origin.hostname)
}

/** Whether `value` is one of an entry's two credential kinds. */
function isHostCredentialKind(value: unknown): value is HostCredentialRef['kind'] {
  return value === 'device-token' || value === 'remote-cookie'
}

/** Whether `value` is an ISO 8601 timestamp acceptable in the document. */
function isHostTimestamp(value: unknown): boolean {
  if (typeof value !== 'string' || !HOST_TIMESTAMP_PATTERN.test(value)) return false
  return !Number.isNaN(new Date(value).getTime())
}

/** Whether `value` is a positive safe integer. */
function isPositiveSafeInteger(value: unknown): boolean {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/** Whether `value` is a valid normalized origin string. */
function isNormalizedOrigin(value: unknown): boolean {
  return typeof value === 'string' && normalizeHostOrigin(value) === value
}

/** Which validation a candidate entry failed, or null when it passes. */
function entryRejectionReason(candidate: unknown): DesktopHostsRejection['reason'] | null {
  if (typeof candidate !== 'object' || candidate === null) return 'kind'
  const record = candidate as Record<string, unknown>
  if (record['id'] === undefined || !isHostId(record['id'])) return 'id'
  switch (record['kind']) {
    case 'local':
      if (typeof record['label'] !== 'string' || record['label'].length === 0
        || record['label'].length > HOST_LABEL_MAX_CHARS) return 'label'
      if (typeof record['runtimeDir'] !== 'string' || record['runtimeDir'].length === 0) return 'runtimeDir'
      if (record['lastUsedAt'] !== undefined && !isHostTimestamp(record['lastUsedAt'])) return 'timestamp'
      return null
    case 'remote':
      if (typeof record['label'] !== 'string' || record['label'].length === 0
        || record['label'].length > HOST_LABEL_MAX_CHARS) return 'label'
      if (typeof record['origin'] !== 'string' || !isNormalizedOrigin(record['origin'])) return 'origin'
      const credential = record['credential']
      if (typeof credential !== 'object' || credential === null || !('kind' in credential) || !('ref' in credential)) return 'credential'
      if (!isHostCredentialKind(credential.kind) || typeof credential.ref !== 'string'
        || credential.ref.length < 1 || credential.ref.length > 64) return 'credential'
      if (typeof record['requireTls'] !== 'boolean') return 'requireTls'
      if (record['certificateFingerprint'] !== null && (typeof record['certificateFingerprint'] !== 'string'
        || record['certificateFingerprint'].length === 0
        || record['certificateFingerprint'].length > HOST_FINGERPRINT_MAX_CHARS)) return 'fingerprint'
      if (record['lastSeenAt'] !== undefined && !isHostTimestamp(record['lastSeenAt'])) return 'timestamp'
      if (record['protocolVersion'] !== undefined && !isPositiveSafeInteger(record['protocolVersion'])) return 'protocolVersion'
      return null
    default:
      return 'kind'
  }
}

/**
 * Whether `value` matches {@link HostId} (1–64 chars, `[a-z0-9]` first, then `[a-z0-9-]`).
 * @param value - Candidate id from a persisted document or form input.
 * @returns True when the value can name a Host.
 */
export function isHostId(value: unknown): value is HostId {
  return typeof value === 'string' && HOST_ID_PATTERN.test(value)
}

/** Whether `value` is a local or remote entry accepted by the current reader. */
function isDesktopHostEntry(value: unknown): value is DesktopHostEntry {
  return typeof value === 'object' && value !== null && entryRejectionReason(value) === null
}

/** One entry the reader dropped, by its position in the file. */
export type DesktopHostsRejection = {
  readonly index: number
  /** Entry `id` when it was present and a string, else null. */
  readonly id: string | null
  readonly reason: 'kind' | 'id' | 'label' | 'origin' | 'credential' | 'runtimeDir' | 'fingerprint'
    | 'protocolVersion' | 'timestamp' | 'requireTls' | 'duplicate-id' | 'duplicate-origin'
}

/** Outcome of reading `desktop/hosts.json`. */
export type DesktopHostsRead =
  | { readonly kind: 'missing' }
  | { readonly kind: 'error'; readonly error: DesktopHostsFileError }
  | {
    readonly kind: 'ready'
    readonly document: DesktopHostsDocument
    readonly hosts: readonly DesktopHostEntry[]
    readonly rejected: readonly DesktopHostsRejection[]
  }

/** Whether `value` is a remote entry in the shape `save` writes. */
function isRemoteHostEntry(value: DesktopHostEntry): value is RemoteHostEntry {
  return value.kind === 'remote'
}


/** The `desktop/hosts.json` document under Electron `userData`, read and written atomically. */
export class DesktopHostsFile {
  /** Registry file path, `<userData>/desktop/hosts.json`. */
  readonly path: string

  /**
   * @param userData - Electron-owned userData directory, never a Renderer-supplied path.
   */
  constructor(userData: string) {
    this.path = join(userData, 'desktop', 'hosts.json')
  }

  /**
   * Read and validate the registry, dropping invalid or duplicated entries.
   * @returns `missing` when the file does not exist, `error` when it cannot be
   *   parsed or fails whole-document validation, else `ready` with the valid
   *   entries and every rejected entry's index and reason.
   */
  async read(): Promise<DesktopHostsRead> {
    let raw: string
    try {
      raw = await readFile(this.path, 'utf8')
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { kind: 'missing' }
      return { kind: 'error', error: new DesktopHostsFileError({ kind: 'read' }, this.path, { cause: error }) }
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return { kind: 'error', error: new DesktopHostsFileError({ kind: 'invalid', reason: 'json' }, this.path) }
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { kind: 'error', error: new DesktopHostsFileError({ kind: 'invalid', reason: 'structure' }, this.path) }
    }
    const root = parsed as Record<string, unknown>
    const hostsValue = root['hosts']
    if (!Array.isArray(hostsValue)) {
      return { kind: 'error', error: new DesktopHostsFileError({ kind: 'invalid', reason: 'structure' }, this.path) }
    }
    if (root['version'] !== DESKTOP_HOSTS_VERSION) {
      return { kind: 'error', error: new DesktopHostsFileError({ kind: 'invalid', reason: 'version' }, this.path) }
    }
    const hosts: DesktopHostEntry[] = []
    const rejected: DesktopHostsRejection[] = []
    const knownIds = new Set<string>()
    const knownOrigins = new Set<string>()
    for (let index = 0; index < hostsValue.length; index += 1) {
      const value = hostsValue[index]
      const record = typeof value === 'object' && value !== null ? value as Record<string, unknown> : null
      const id = typeof record?.['id'] === 'string' ? record['id'] : null
      const drop = (reason: DesktopHostsRejection['reason']): void => {
        rejected.push({ index, id, reason })
      }
      const rejection = entryRejectionReason(value)
      if (rejection !== null) {
        drop(rejection)
        continue
      }
      const entry = value as DesktopHostEntry
      if (knownIds.has(entry.id)) {
        drop('duplicate-id')
        continue
      }
      const origin = isRemoteHostEntry(entry) ? entry.origin : null
      if (origin !== null && knownOrigins.has(origin)) {
        drop('duplicate-origin')
        continue
      }
      knownIds.add(entry.id)
      if (origin !== null) knownOrigins.add(origin)
      hosts.push(entry)
    }
    const activeHostId = typeof root['activeHostId'] === 'string' && knownIds.has(root['activeHostId'])
      ? root['activeHostId']
      : null
    const openHostIds = Array.isArray(root['openHostIds'])
      ? (root['openHostIds'].filter((candidate): candidate is HostId =>
        typeof candidate === 'string' && knownIds.has(candidate)))
      : []
    return {
      kind: 'ready',
      document: { version: DESKTOP_HOSTS_VERSION, hosts, activeHostId, openHostIds },
      hosts,
      rejected,
    }
  }

  /**
   * Replace the registry with `document` in one atomic step.
   * @param document - Validated document as produced by {@link DesktopHostsFile.read}.
   * @throws DesktopHostsFileError when `document` is not consistent or the write fails.
   */
  async save(document: DesktopHostsDocument): Promise<void> {
    validateSaveDocument(document, this.path)
    try {
      await writeFileAtomic(this.path, `${JSON.stringify(document)}\n`, { mode: 0o600, dirMode: 0o700 })
    } catch (error) {
      throw new DesktopHostsFileError({ kind: 'write', operation: 'save', effect: 'unknown' }, this.path, { cause: error })
    }
  }
}

/** Reject a `save` document that no `read` could have produced. */
function validateSaveDocument(document: DesktopHostsDocument, path: string): void {
  if (!isDesktopHostsDocument(document)) {
    throw new DesktopHostsFileError({ kind: 'invalid', reason: 'structure' }, path)
  }
  const ids = new Set<string>()
  const origins = new Set<string>()
  for (const host of document.hosts) {
    if (ids.has(host.id)) throw new DesktopHostsFileError({ kind: 'invalid', reason: 'duplicate', field: 'id' }, path)
    ids.add(host.id)
    if (isRemoteHostEntry(host)) {
      if (origins.has(host.origin)) {
        throw new DesktopHostsFileError({ kind: 'invalid', reason: 'duplicate', field: 'origin' }, path)
      }
      origins.add(host.origin)
    }
  }
  if (document.activeHostId !== null && !ids.has(document.activeHostId)) {
    throw new DesktopHostsFileError({ kind: 'invalid', reason: 'structure' }, path)
  }
  for (const hostId of document.openHostIds) {
    if (!ids.has(hostId)) throw new DesktopHostsFileError({ kind: 'invalid', reason: 'structure' }, path)
  }
}

/** Whether `value` matches {@link DesktopHostsDocument} field by field. */
function isDesktopHostsDocument(value: DesktopHostsDocument): boolean {
  if (value.version !== DESKTOP_HOSTS_VERSION) return false
  if (!Array.isArray(value.hosts) || !value.hosts.every(isDesktopHostEntry)) return false
  if (value.activeHostId !== null && !isHostId(value.activeHostId)) return false
  if (!Array.isArray(value.openHostIds) || !value.openHostIds.every(isHostId)) return false
  return true
}
