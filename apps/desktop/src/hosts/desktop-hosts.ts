/**
 * Shell-owned multi-host runtime: loads the persisted registry, authenticates every Host the
 * shell can proxy to, and switches the active Host on request. The window's protocol handler,
 * boot stream, and browser guests keep reading one {@link HostSessionTable}; this module only
 * decides what belongs in it.
 */

import type {
  DesktopHostStatus, DesktopHostsRequest, DesktopHostsSnapshot, DesktopHostUnavailableReason,
} from '../ipc.ts'
import {
  DESKTOP_HOSTS_VERSION, isAllowedAttachOrigin, normalizeHostOrigin,
  type DesktopHostEntry, type DesktopHostsDocument, type DesktopHostsFile, type DesktopHostsRejection,
  type HostCredentialRef, type HostId, type LocalHostEntry, type RemoteHostEntry,
} from './registry.ts'
import { HostSessionTable } from './sessions.ts'

/** Registry id the shell uses for its own child when the file does not name one. */
const DEFAULT_LOCAL_HOST_ID: HostId = 'local'

/** Label written for the spawned Host when the registry has no local entry to keep. */
const DEFAULT_LOCAL_LABEL = 'This machine'

/** Facts about the Host this shell just spawned; the authoritative local entry. */
export interface SpawnedDesktopHost {
  /** Origin the child reported, normalized before it is stored or registered. */
  readonly origin: string
  /** Cookie the child issued to the shell for that origin. */
  readonly cookie: string
  /** Absolute runtime directory the shell spawns, stored for the next launch. */
  readonly runtimeDir: string
  /** Label to use only when the registry has no local entry of its own. */
  readonly label?: string
}

/** One registry entry resolved into what the shell authenticates against. */
export interface DesktopHostAttachTarget {
  readonly hostId: HostId
  /** Registered origin, never learned from the network. */
  readonly origin: string
  /** Credential reference recorded for a remote Host; null for the spawned Host. */
  readonly credential: HostCredentialRef | null
}

/** Construction inputs for {@link DesktopHosts}. */
export interface DesktopHostsOptions {
  readonly file: Pick<DesktopHostsFile, 'read' | 'save'>
  /** Table the protocol handler, boot stream, and browser guests already read. */
  readonly sessions: HostSessionTable
  /**
   * Exchange a Host's attach target for a cookie. `main.ts` passes
   * `authenticateWebHost`, so a spawned and a remote Host sign in the same way.
   */
  readonly authenticate: (target: DesktopHostAttachTarget) => Promise<string>
  /** Diagnostic sink; defaults to `console.warn`. */
  readonly log?: (message: string) => void
  /** Clock for persisted timestamps; defaults to the system clock. */
  readonly now?: () => string
}

/** Probe result for one Host, without the entry fields the snapshot adds. */
type DesktopHostAvailability =
  | { readonly state: 'ready' }
  | { readonly state: 'unavailable'; readonly reason: DesktopHostUnavailableReason }

/** Thrown when a switch names a Host the registry cannot activate. */
export class DesktopHostSwitchError extends Error {
  /**
   * @param hostId - Host the caller asked for.
   * @param reason - `unknown` when the registry has no such id, `unavailable` when it has no session.
   */
  constructor(readonly hostId: string, readonly reason: 'unknown' | 'unavailable') {
    super(reason === 'unknown'
      ? `desktop hosts registry does not know host ${hostId}`
      : `desktop host ${hostId} has no session`)
    this.name = 'DesktopHostSwitchError'
  }
}

/**
 * Parse an untrusted IPC payload into a Hosts request.
 * @param value - Value the Renderer sent; never trusted.
 * @returns The request, with only the operations this channel serves.
 * @throws TypeError when the payload is not one of those operations.
 */
export function parseDesktopHostsRequest(value: unknown): DesktopHostsRequest {
  if (typeof value !== 'object' || value === null) throw new TypeError('desktop hosts request must be an object')
  const record = value as Record<string, unknown>
  const operation = record['operation']
  if (operation === 'list' || operation === 'active') return { operation }
  if (operation === 'switch') {
    const hostId = record['hostId']
    if (typeof hostId !== 'string' || hostId.length === 0) {
      throw new TypeError('desktop hosts switch requires a host id')
    }
    return { operation, hostId }
  }
  throw new TypeError('desktop hosts request names an unknown operation')
}

/** Whether `candidate` is the same document the reader produced. */
function matchesDocument(candidate: DesktopHostsDocument, previous: DesktopHostsDocument | null): boolean {
  return previous !== null && JSON.stringify(candidate) === JSON.stringify(previous)
}

/** The shell's Host registry, session table, and probe state. */
export class DesktopHosts {
  private readonly file: DesktopHostsOptions['file']
  private readonly sessions: HostSessionTable
  private readonly authenticate: DesktopHostsOptions['authenticate']
  private readonly log: (message: string) => void
  private readonly now: () => string
  private document: DesktopHostsDocument = {
    version: DESKTOP_HOSTS_VERSION, hosts: [], activeHostId: null, openHostIds: [],
  }
  private readonly statuses = new Map<HostId, DesktopHostAvailability>()
  private rejected: readonly DesktopHostsRejection[] = []

  /** @param options - Registry file, session table, authenticator, and diagnostics hooks. */
  constructor(options: DesktopHostsOptions) {
    this.file = options.file
    this.sessions = options.sessions
    this.authenticate = options.authenticate
    this.log = options.log ?? ((message: string) => { console.warn(message) })
    this.now = options.now ?? (() => new Date().toISOString())
  }

  /**
   * Read the registry, register the spawned Host, attach every remote entry, and activate the
   * persisted Host when it has a session. A remote Host that cannot be attached is recorded and
   * logged; it never rejects this call, so the window still opens on the spawned Host.
   * @param spawned - Facts about the Host this shell just spawned.
   * @returns The snapshot after activation.
   * @throws TypeError when `spawned.origin` is not a normalized `http(s)` origin.
   */
  async start(spawned: SpawnedDesktopHost): Promise<DesktopHostsSnapshot> {
    const origin = normalizeHostOrigin(spawned.origin)
    if (origin === null) throw new TypeError(`desktop host origin is not normalized: ${spawned.origin}`)
    this.statuses.clear()
    this.rejected = []
    // A replacement Host (update recovery) re-runs this: drop every earlier session first so a
    // remote that no longer attaches cannot leave a stale cookie behind a switchable id.
    for (const hostId of this.sessions.ids()) this.sessions.remove(hostId)
    const read = await this.file.read()
    let document: DesktopHostsDocument
    let writable = true
    if (read.kind === 'ready') {
      for (const rejection of read.rejected) {
        const named = rejection.id === null ? '' : ` (${rejection.id})`
        this.log(`desktop hosts registry dropped entry ${rejection.index}${named}: ${rejection.reason}`)
      }
      this.rejected = read.rejected
      document = read.document
    } else {
      if (read.kind === 'error') {
        // A corrupt file must not strand the shell: keep the local Host usable and leave the file
        // untouched so the user can repair it instead of losing entries to an overwrite.
        writable = false
        this.log(`desktop hosts registry could not be read: ${read.error.message}`)
      }
      document = { version: DESKTOP_HOSTS_VERSION, hosts: [], activeHostId: null, openHostIds: [] }
    }
    const timestamp = this.now()
    const reconciled = reconcileLocal(document, spawned, timestamp)
    document = reconciled.document
    for (const entry of document.hosts) {
      if (entry.kind === 'local' && entry.id !== reconciled.localId) {
        this.statuses.set(entry.id, { state: 'unavailable', reason: 'not-spawned' })
        this.log(`desktop host ${entry.id} is unavailable: this shell only spawns ${reconciled.localId}`)
      }
    }
    this.sessions.register({ hostId: reconciled.localId, origin, cookie: spawned.cookie })
    this.statuses.set(reconciled.localId, { state: 'ready' })
    const remotes = document.hosts.filter(isRemoteEntry)
    await Promise.all(remotes.map(entry => this.attach(entry)))
    const attached = new Set(remotes.filter(entry => this.statuses.get(entry.id)?.state === 'ready')
      .map(entry => entry.id))
    document = {
      ...document,
      hosts: document.hosts.map(entry => entry.kind === 'remote' && attached.has(entry.id)
        ? { ...entry, lastSeenAt: timestamp }
        : entry),
    }
    const desired = document.activeHostId !== null && this.sessions.find(document.activeHostId) !== null
      ? document.activeHostId
      : reconciled.localId
    if (document.activeHostId !== desired) {
      if (document.activeHostId !== null) {
        this.log(`desktop host ${document.activeHostId} has no session; activating ${desired}`)
      }
      document = { ...document, activeHostId: desired }
    }
    this.sessions.activate(desired)
    if (writable && !matchesDocument(document, read.kind === 'ready' ? read.document : null)) {
      try {
        await this.file.save(document)
      } catch (error) {
        // Persistence is a convenience here; the in-memory registry still opened the window.
        this.log(`desktop hosts registry could not be saved: ${error instanceof Error ? error.message : 'unknown error'}`)
      }
    }
    this.document = document
    return this.snapshot()
  }

  /**
   * Answer one Hosts IPC request.
   * @param request - Already-parsed request from {@link parseDesktopHostsRequest}.
   * @returns The snapshot before or after the switch.
   */
  dispatch(request: DesktopHostsRequest): Promise<DesktopHostsSnapshot> {
    return request.operation === 'switch' ? this.switchTo(request.hostId) : Promise.resolve(this.snapshot())
  }

  /**
   * Make a registered Host the one the window proxies to. The registry records the choice before
   * the session changes, so a failed write leaves the previous Host active.
   * @param hostId - Host the caller asked for.
   * @returns The snapshot after activation.
   * @throws DesktopHostSwitchError when the registry does not know the id or has no session for it.
   * @throws DesktopHostsFileError when the registry cannot be written.
   */
  async switchTo(hostId: string): Promise<DesktopHostsSnapshot> {
    if (!this.document.hosts.some(entry => entry.id === hostId)) {
      throw new DesktopHostSwitchError(hostId, 'unknown')
    }
    if (this.sessions.find(hostId) === null) throw new DesktopHostSwitchError(hostId, 'unavailable')
    const next: DesktopHostsDocument = { ...this.document, activeHostId: hostId }
    await this.file.save(next)
    this.document = next
    this.sessions.activate(hostId)
    return this.snapshot()
  }

  /** @returns The active Host, every registered Host's probe state, and dropped entries. */
  snapshot(): DesktopHostsSnapshot {
    return {
      activeHostId: this.sessions.active()?.hostId ?? null,
      hosts: this.document.hosts.map(entry => this.statusOf(entry)),
      rejected: this.rejected,
    }
  }

  /** Authenticate one remote entry and register its cookie against its own origin. */
  private async attach(entry: RemoteHostEntry): Promise<void> {
    if (!isAllowedAttachOrigin(entry, entry.origin)) {
      this.statuses.set(entry.id, { state: 'unavailable', reason: 'refused' })
      this.log(`desktop host ${entry.id} is unavailable: its registered origin is not permitted for attach`)
      return
    }
    let cookie: string
    try {
      cookie = await this.authenticate({ hostId: entry.id, origin: entry.origin, credential: entry.credential })
    } catch (error) {
      // Node's fetch rejects an unreachable peer with TypeError; the Host's own refusal is a plain
      // Error, so the two read differently in the UI without parsing messages.
      const reason: DesktopHostUnavailableReason = error instanceof TypeError ? 'unreachable' : 'authentication'
      this.statuses.set(entry.id, { state: 'unavailable', reason })
      this.log(`desktop host ${entry.id} is unavailable: ${reason === 'unreachable'
        ? 'it could not be reached'
        : 'it refused authentication'}`)
      return
    }
    this.sessions.register({ hostId: entry.id, origin: entry.origin, cookie })
    this.statuses.set(entry.id, { state: 'ready' })
  }

  /** @returns The entry's fields plus its probe state, or `pending` before {@link start}. */
  private statusOf(entry: DesktopHostEntry): DesktopHostStatus {
    const availability = this.statuses.get(entry.id)
    const base = { id: entry.id, kind: entry.kind, label: entry.label }
    if (availability === undefined) return { ...base, state: 'pending' }
    if (availability.state === 'ready') return { ...base, state: 'ready' }
    return { ...base, state: 'unavailable', reason: availability.reason }
  }
}

/** Whether `entry` is a remote Host entry. */
function isRemoteEntry(entry: DesktopHostEntry): entry is RemoteHostEntry {
  return entry.kind === 'remote'
}

/**
 * Put the spawned Host into the document and decide which local id this shell serves.
 * @param document - Document the reader produced, or an empty one when it was absent.
 * @param spawned - Facts about the Host this shell just spawned.
 * @param timestamp - ISO instant recorded as `lastUsedAt`.
 * @returns The document with the authoritative local entry and the selected local id.
 */
function reconcileLocal(
  document: DesktopHostsDocument,
  spawned: SpawnedDesktopHost,
  timestamp: string,
): { readonly document: DesktopHostsDocument; readonly localId: HostId } {
  const existing = document.hosts.find((entry): entry is LocalHostEntry => entry.kind === 'local')
  const localId = existing?.id ?? DEFAULT_LOCAL_HOST_ID
  const entry: LocalHostEntry = {
    id: localId,
    kind: 'local',
    label: spawned.label ?? existing?.label ?? DEFAULT_LOCAL_LABEL,
    runtimeDir: spawned.runtimeDir,
    lastUsedAt: timestamp,
  }
  const firstLaunch = document.hosts.length === 0
  const hosts = existing === undefined
    ? [entry, ...document.hosts]
    : document.hosts.map(candidate => candidate === existing ? entry : candidate)
  return {
    document: {
      ...document,
      hosts,
      // A fresh registry starts on the spawned Host; an existing one keeps its own selection.
      activeHostId: firstLaunch ? localId : document.activeHostId,
      openHostIds: firstLaunch ? [localId] : document.openHostIds,
    },
    localId,
  }
}
