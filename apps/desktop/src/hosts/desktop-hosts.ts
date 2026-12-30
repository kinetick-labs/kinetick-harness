/**
 * Shell-owned multi-host runtime: loads the persisted registry, authenticates every Host the
 * shell can proxy to, and switches the active Host on request. The window's protocol handler,
 * boot stream, and browser guests keep reading one {@link HostSessionTable}; this module only
 * decides what belongs in it.
 */

import type {
  DesktopHostStatus, DesktopHostsRequest, DesktopHostsSnapshot, DesktopHostUnavailableReason,
  HostFormInitial,
} from '../ipc.ts'
import { DESKTOP_HOSTS_VERSION, isAllowedAttachOrigin, normalizeHostOrigin, type DesktopHostEntry, type DesktopHostsDocument, type DesktopHostsFile, type DesktopHostsRejection, type HostCredentialRef, type HostId, type LocalHostEntry, type RemoteHostEntry } from './registry.ts'
import type { HostSecrets } from './secrets.ts'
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

/** Values the native Add/Edit Host form submits; every field is already trimmed. */
export interface DesktopRemoteHostInput {
  /** Human name shown in the Hosts menu; 1–80 characters. */
  readonly label: string
  /** Origin the user typed; normalized with the registry's rules before storage. */
  readonly origin: string
  /** Bearer token stored through the secret store; never persisted in the registry. Blank while editing keeps the stored token. */
  readonly token: string
  /** Explicit consent to connect over plain HTTP; false refuses an `http:` origin. */
  readonly allowPlainHttp: boolean
}

/** Construction inputs for {@link DesktopHosts}. */
export interface DesktopHostsOptions {
  readonly file: Pick<DesktopHostsFile, 'read' | 'save'>
  /** Table the protocol handler, boot stream, and browser guests already read. */
  readonly sessions: HostSessionTable
  /** Encrypted token store the Add Host flow and this runtime share with `main.ts`. */
  readonly secrets: HostSecrets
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

/** Why an Add Host submission was refused. Never carries the token. */
export type DesktopHostAddProblem = 'label' | 'origin' | 'plain-http' | 'token' | 'duplicate-id' | 'duplicate-origin'

/** Message for a {@link DesktopHostAddError}; actionable without echoing user input. */
function describeHostAddProblem(problem: DesktopHostAddProblem): string {
  switch (problem) {
    case 'label': return 'desktop host label must be 1 to 80 characters'
    case 'origin': return 'desktop host origin must be a normalized http(s) origin'
    case 'plain-http': return 'desktop host plain HTTP requires explicit consent'
    case 'token': return 'desktop host token must not be empty'
    case 'duplicate-id': return 'desktop hosts registry already has a host with this id'
    case 'duplicate-origin': return 'desktop hosts registry already has a host with this origin'
  }
}

/** Thrown when the native Add Host form submits values the registry cannot accept. */
export class DesktopHostAddError extends Error {
  /** @param problem - Which rule the submission broke; the token is never included. */
  constructor(readonly problem: DesktopHostAddProblem) {
    super(describeHostAddProblem(problem))
    this.name = 'DesktopHostAddError'
  }
}

/** Why an Edit Host submission was refused. Never carries the token. */
export type DesktopHostEditProblem = 'unknown' | 'local' | 'label' | 'origin' | 'plain-http' | 'duplicate-origin'

/** Message for a {@link DesktopHostEditError}; actionable without echoing user input. */
function describeHostEditProblem(problem: DesktopHostEditProblem): string {
  switch (problem) {
    case 'unknown': return 'desktop hosts registry does not know this host'
    case 'local': return 'the spawned host cannot be edited'
    case 'label': return 'desktop host label must be 1 to 80 characters'
    case 'origin': return 'desktop host origin must be a normalized http(s) origin'
    case 'plain-http': return 'desktop host plain HTTP requires explicit consent'
    case 'duplicate-origin': return 'desktop hosts registry already has a host with this origin'
  }
}

/** Thrown when an Edit Host submission names a Host or value the registry cannot accept. */
export class DesktopHostEditError extends Error {
  /**
   * @param hostId - Registry id the edit named.
   * @param problem - Which rule the edit broke; the token is never included.
   */
  constructor(readonly hostId: string, readonly problem: DesktopHostEditProblem) {
    super(describeHostEditProblem(problem))
    this.name = 'DesktopHostEditError'
  }
}

/** Form fields validated before an add or edit touches the registry or secret store. */
type ValidatedRemoteHost = {
  readonly label: string
  readonly origin: string
  readonly token: string
  readonly requireTls: boolean
}

/** A migrated remote credential and the launch token it replaced for rollback. */
interface RetainedRemoteCookie {
  readonly credential: HostCredentialRef
  readonly original: HostCredentialRef
  readonly previous: string | null
}

/**
 * Validate and normalize the label, origin, token, and plain-HTTP consent of a submission.
 * @param input - Trimmed form values.
 * @returns The normalized fields, or the first field rule the input broke.
 */
function validateRemoteHost(
  input: DesktopRemoteHostInput,
): { readonly ok: true; readonly values: ValidatedRemoteHost }
  | { readonly ok: false; readonly problem: 'label' | 'origin' | 'plain-http' } {
  const label = input.label.trim()
  if (label.length === 0 || label.length > 80) return { ok: false, problem: 'label' }
  const origin = normalizeHostOrigin(input.origin.trim())
  if (origin === null) return { ok: false, problem: 'origin' }
  if (new URL(origin).protocol === 'http:' && !input.allowPlainHttp) return { ok: false, problem: 'plain-http' }
  return { ok: true, values: { label, origin, token: input.token.trim(), requireTls: !input.allowPlainHttp } }
}

/**
 * Put a Host's previous token back after a failed registry write; never masks the caller's error.
 * @param secrets - Encrypted store holding the Host token.
 * @param hostId - Registry id whose token was replaced.
 * @param previous - Token read before the replacement, or null when none was stored.
 * @param log - Diagnostic sink that records a failed restore.
 */
async function restoreHostSecret(
  secrets: HostSecrets, hostId: string, previous: string | null, log: (message: string) => void,
): Promise<void> {
  try {
    if (previous === null) await secrets.remove(hostId)
    else await secrets.save(hostId, previous)
  } catch (error) {
    log(`desktop host secret could not be restored: ${error instanceof Error ? error.message : 'unknown error'}`)
  }
}

/** Why a Host could not be removed. */
export type DesktopHostRemoveProblem = 'unknown' | 'local' | 'active'

/** Message for a {@link DesktopHostRemoveError}. */
function describeHostRemoveProblem(problem: DesktopHostRemoveProblem): string {
  switch (problem) {
    case 'unknown': return 'desktop hosts registry does not know this host'
    case 'local': return 'the spawned host cannot be removed'
    case 'active': return 'the active host cannot be removed'
  }
}

/** Thrown when a removal names a Host the shell must keep. */
export class DesktopHostRemoveError extends Error {
  /**
   * @param hostId - Host the caller asked to remove.
   * @param problem - `unknown` when absent, `local` for the spawned Host, `active` for the
   *   Host the window is currently proxying to.
   */
  constructor(readonly hostId: string, readonly problem: DesktopHostRemoveProblem) {
    super(describeHostRemoveProblem(problem))
    this.name = 'DesktopHostRemoveError'
  }
}

/**
 * Derive the registry id the Add Host form can use without asking for one.
 * @param label - Trimmed display name.
 * @param origin - Normalized origin, used when the label has no ASCII word characters.
 * @returns A valid {@link HostId}; callers still refuse an id already in the registry.
 */
export function hostIdFromLabel(label: string, origin: string): string {
  const slug = (value: string): string => value.toLowerCase().normalize('NFKD')
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replace(/^-+/u, '')
    .replace(/-+$/u, '')
    .slice(0, 64)
    .replace(/-+$/u, '')
  const fromLabel = slug(label)
  if (fromLabel !== '') return fromLabel
  // A label written only in a non-Latin script still needs a stable, readable id.
  const fromOrigin = slug(new URL(origin).hostname)
  return fromOrigin === '' ? 'host' : fromOrigin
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
  private readonly secrets: HostSecrets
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
    this.secrets = options.secrets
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
    this.sessions.register({ hostId: reconciled.localId, origin, cookie: spawned.cookie, remote: false })
    this.statuses.set(reconciled.localId, { state: 'ready' })
    const remotes = document.hosts.filter(isRemoteEntry)
    const attachments = await Promise.all(remotes.map(async entry => ({ entry, outcome: await this.attach(entry) })))
    const attached = new Set(remotes.filter(entry => this.statuses.get(entry.id)?.state === 'ready')
      .map(entry => entry.id))
    const retained = new Map<HostId, RetainedRemoteCookie>()
    if (writable) {
      for (const { entry, outcome } of attachments) {
        if (outcome === null || !outcome.exchangedToken) continue
        const saved = await this.retainRemoteCookie(entry.id, outcome.cookie)
        if (saved === null) continue
        retained.set(entry.id, {
          credential: { kind: 'remote-cookie', ref: entry.credential.ref },
          original: entry.credential,
          previous: saved.previous,
        })
      }
    }
    document = {
      ...document,
      hosts: document.hosts.map((entry) => {
        if (entry.kind !== 'remote') return entry
        const migrated = retained.get(entry.id)
        return {
          ...entry,
          ...(migrated === undefined ? {} : { credential: migrated.credential }),
          ...(attached.has(entry.id) ? { lastSeenAt: timestamp } : {}),
        }
      }),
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
        for (const [hostId, migrated] of retained) {
          await restoreHostSecret(this.secrets, hostId, migrated.previous, this.log)
        }
        document = {
          ...document,
          hosts: document.hosts.map((entry) => {
            if (entry.kind !== 'remote') return entry
            const migrated = retained.get(entry.id)
            return migrated === undefined ? entry : { ...entry, credential: migrated.original }
          }),
        }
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

  /**
   * Add a remote Host from the native form, store its token, and attach it without a restart.
   * The document is written before the entry becomes visible to callers; a failed token write
   * or registry write leaves the previous registry untouched.
   * @param input - Trimmed label, origin, bearer token, and plain-HTTP consent from the form.
   * @returns The snapshot after the attach attempt; an unreachable Host is still listed.
   * @throws DesktopHostAddError when a field or uniqueness rule fails.
   * @throws HostSecretsError when the token cannot be stored (for example, no encryption backend).
   * @throws DesktopHostsFileError when the registry cannot be written; the stored token is removed.
   */
  async addRemoteHost(input: DesktopRemoteHostInput): Promise<DesktopHostsSnapshot> {
    const validated = validateRemoteHost(input)
    if (!validated.ok) throw new DesktopHostAddError(validated.problem)
    const { label, origin, token, requireTls } = validated.values
    if (token.length === 0) throw new DesktopHostAddError('token')
    const id = hostIdFromLabel(label, origin)
    if (this.document.hosts.some(entry => entry.id === id)) throw new DesktopHostAddError('duplicate-id')
    if (this.document.hosts.some(entry => entry.kind === 'remote' && entry.origin === origin)) {
      throw new DesktopHostAddError('duplicate-origin')
    }
    const entry: RemoteHostEntry = {
      id,
      kind: 'remote',
      label,
      origin,
      credential: { kind: 'device-token', ref: id },
      requireTls,
      certificateFingerprint: null,
    }
    // The secret is written first: a document that names a credential the store does not have
    // would attach as `authentication` on every later launch.
    await this.secrets.save(id, token)
    const next: DesktopHostsDocument = { ...this.document, hosts: [...this.document.hosts, entry] }
    try {
      await this.file.save(next)
    } catch (error) {
      await this.secrets.remove(id).catch(() => undefined)
      throw error
    }
    this.document = next
    const outcome = await this.attach(entry)
    if (this.statuses.get(id)?.state === 'ready') {
      const retained = outcome !== null && outcome.exchangedToken
        ? await this.retainRemoteCookie(id, outcome.cookie)
        : null
      const credential: HostCredentialRef = retained === null
        ? entry.credential
        : { kind: 'remote-cookie', ref: entry.credential.ref }
      const seen: DesktopHostsDocument = {
        ...this.document,
        hosts: this.document.hosts.map(candidate => candidate.id === id && candidate.kind === 'remote'
          ? { ...candidate, credential, lastSeenAt: this.now() }
          : candidate),
      }
      this.document = seen
      try {
        await this.file.save(seen)
      } catch (error) {
        if (retained !== null) {
          await restoreHostSecret(this.secrets, id, retained.previous, this.log)
          this.document = {
            ...this.document,
            hosts: this.document.hosts.map(candidate => candidate.id === id && candidate.kind === 'remote'
              ? { ...candidate, credential: entry.credential }
              : candidate),
          }
        }
        // The Host is already usable in memory; the next launch only loses a `lastSeenAt`.
        this.log(`desktop hosts registry could not be saved: ${error instanceof Error ? error.message : 'unknown error'}`)
      }
    }
    return this.snapshot()
  }

  /**
   * Read the stored fields the Edit Host form starts from.
   * @param hostId - Registry id of the remote Host to edit.
   * @returns Its label, origin, and current plain-HTTP consent.
   * @throws DesktopHostEditError when the id is unknown or names the spawned Host.
   */
  editForm(hostId: string): HostFormInitial {
    const entry = this.document.hosts.find(candidate => candidate.id === hostId)
    if (entry === undefined) throw new DesktopHostEditError(hostId, 'unknown')
    if (entry.kind === 'local') throw new DesktopHostEditError(hostId, 'local')
    return { label: entry.label, origin: entry.origin, allowPlainHttp: !entry.requireTls }
  }

  /**
   * Apply an Edit Host submission: update the stored fields, optionally replace the token, and
   * re-attach without a restart. A failed attach leaves the new settings stored and the Host
   * unavailable; when the active Host cannot attach, the spawned Host becomes active again.
   * @param hostId - Registry id the user selected in the Edit Host submenu.
   * @param input - Trimmed label, origin, token (blank keeps the stored token), and plain-HTTP consent.
   * @returns The snapshot after the attach attempt.
   * @throws DesktopHostEditError when the id, a field, or origin uniqueness rule fails.
   * @throws HostSecretsError when a new token cannot be stored.
   * @throws DesktopHostsFileError when the registry cannot be written; a replaced token is restored.
   */
  async editRemoteHost(hostId: string, input: DesktopRemoteHostInput): Promise<DesktopHostsSnapshot> {
    const existing = this.document.hosts.find(candidate => candidate.id === hostId)
    if (existing === undefined) throw new DesktopHostEditError(hostId, 'unknown')
    if (existing.kind === 'local') throw new DesktopHostEditError(hostId, 'local')
    const validated = validateRemoteHost(input)
    if (!validated.ok) throw new DesktopHostEditError(hostId, validated.problem)
    const { label, origin, token, requireTls } = validated.values
    if (this.document.hosts.some(candidate => candidate.id !== hostId && candidate.kind === 'remote'
      && candidate.origin === origin)) {
      throw new DesktopHostEditError(hostId, 'duplicate-origin')
    }
    const originChanged = origin !== existing.origin
    const credential: HostCredentialRef = token.length > 0
      ? { kind: 'device-token', ref: existing.credential.ref }
      : existing.credential
    const updated: RemoteHostEntry = {
      id: existing.id,
      kind: 'remote',
      label,
      origin,
      credential,
      requireTls,
      certificateFingerprint: existing.certificateFingerprint,
      ...(originChanged || existing.lastSeenAt === undefined ? {} : { lastSeenAt: existing.lastSeenAt }),
      ...(existing.protocolVersion === undefined ? {} : { protocolVersion: existing.protocolVersion }),
    }
    let previousSecret: string | null | undefined
    if (token.length > 0) {
      previousSecret = await this.secrets.read(hostId)
      await this.secrets.save(hostId, token)
    }
    const next: DesktopHostsDocument = {
      ...this.document,
      hosts: this.document.hosts.map(candidate => candidate.id === hostId ? updated : candidate),
    }
    try {
      await this.file.save(next)
    } catch (error) {
      if (previousSecret !== undefined) await restoreHostSecret(this.secrets, hostId, previousSecret, this.log)
      throw error
    }
    this.document = next
    this.sessions.remove(hostId)
    const outcome = await this.attach(updated)
    if (this.statuses.get(hostId)?.state === 'ready') {
      const retained = outcome !== null && outcome.exchangedToken
        ? await this.retainRemoteCookie(hostId, outcome.cookie)
        : null
      const nextCredential: HostCredentialRef = retained === null
        ? updated.credential
        : { kind: 'remote-cookie', ref: updated.credential.ref }
      const seen: DesktopHostsDocument = {
        ...this.document,
        hosts: this.document.hosts.map(candidate => candidate.id === hostId && candidate.kind === 'remote'
          ? { ...updated, credential: nextCredential, lastSeenAt: this.now() }
          : candidate),
      }
      this.document = seen
      try {
        await this.file.save(seen)
      } catch (error) {
        if (retained !== null) {
          await restoreHostSecret(this.secrets, hostId, retained.previous, this.log)
          this.document = {
            ...this.document,
            hosts: this.document.hosts.map(candidate => candidate.id === hostId && candidate.kind === 'remote'
              ? { ...candidate, credential: updated.credential }
              : candidate),
          }
        }
        // The Host is already usable in memory; the next launch only loses a `lastSeenAt`.
        this.log(`desktop hosts registry could not be saved: ${error instanceof Error ? error.message : 'unknown error'}`)
      }
    } else if (this.sessions.active() === null) {
      const localId = this.document.hosts.find(entry => entry.kind === 'local')?.id
      if (localId !== undefined && this.sessions.find(localId) !== null) {
        this.sessions.activate(localId)
        const repaired: DesktopHostsDocument = { ...this.document, activeHostId: localId }
        this.document = repaired
        this.log(`desktop host ${hostId} has no session after edit; activating ${localId}`)
        try {
          await this.file.save(repaired)
        } catch (error) {
          this.log(`desktop hosts registry could not be saved: ${error instanceof Error ? error.message : 'unknown error'}`)
        }
      }
    }
    return this.snapshot()
  }

  /**
   * Remove a non-active remote Host and its stored token.
   * @param hostId - Registry id the Hosts menu offered for removal.
   * @returns The snapshot without the entry.
   * @throws DesktopHostRemoveError when the Host is unknown, the spawned Host, or currently active.
   * @throws DesktopHostsFileError when the registry cannot be written; nothing else changes.
   */
  async removeRemoteHost(hostId: string): Promise<DesktopHostsSnapshot> {
    const entry = this.document.hosts.find(candidate => candidate.id === hostId)
    if (entry === undefined) throw new DesktopHostRemoveError(hostId, 'unknown')
    if (entry.kind === 'local') throw new DesktopHostRemoveError(hostId, 'local')
    if (this.sessions.active()?.hostId === hostId) throw new DesktopHostRemoveError(hostId, 'active')
    const next: DesktopHostsDocument = {
      ...this.document,
      hosts: this.document.hosts.filter(candidate => candidate.id !== hostId),
      openHostIds: this.document.openHostIds.filter(candidate => candidate !== hostId),
    }
    await this.file.save(next)
    this.document = next
    try {
      await this.secrets.remove(hostId)
    } catch (error) {
      // The entry is already gone; an orphaned ciphertext cannot resurrect it.
      this.log(`desktop host secret could not be removed: ${error instanceof Error ? error.message : 'unknown error'}`)
    }
    this.sessions.remove(hostId)
    this.statuses.delete(hostId)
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

  /**
   * Authenticate one remote entry and register its cookie against its own origin.
   * @param entry - Remote Host entry to attach.
   * @returns The cookie and whether it came from a launch-token exchange, or null when attach failed.
   */
  private async attach(entry: RemoteHostEntry): Promise<{ readonly cookie: string; readonly exchangedToken: boolean } | null> {
    if (!isAllowedAttachOrigin(entry, entry.origin)) {
      this.statuses.set(entry.id, { state: 'unavailable', reason: 'refused' })
      this.log(`desktop host ${entry.id} is unavailable: its registered origin is not permitted for attach`)
      return null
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
      return null
    }
    this.sessions.register({ hostId: entry.id, origin: entry.origin, cookie, remote: true })
    this.statuses.set(entry.id, { state: 'ready' })
    return { cookie, exchangedToken: entry.credential.kind === 'device-token' }
  }

  /**
   * Replace a Host's stored launch token with the browser cookie it exchanged for.
   * @param hostId - Registry id of the remote Host.
   * @param cookie - Cookie header the Host issued for this desktop.
   * @returns The previous stored secret for rollback, or null when the cookie could not be stored.
   */
  private async retainRemoteCookie(hostId: string, cookie: string): Promise<{ readonly previous: string | null } | null> {
    let previous: string | null
    try {
      previous = await this.secrets.read(hostId)
    } catch (error) {
      this.log(`desktop host ${hostId} browser session could not be stored: ${error instanceof Error ? error.message : 'unknown error'}`)
      return null
    }
    if (previous === null) return null
    try {
      await this.secrets.save(hostId, cookie)
      return { previous }
    } catch (error) {
      this.log(`desktop host ${hostId} browser session could not be stored: ${error instanceof Error ? error.message : 'unknown error'}`)
      return null
    }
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
