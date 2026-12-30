import { describe, expect, it, vi } from 'vitest'
import { DESKTOP_HOSTS_VERSION, DesktopHostsFileError, type DesktopHostsDocument, type DesktopHostsRead, type DesktopHostsRejection, type LocalHostEntry, type RemoteHostEntry } from '../src/hosts/registry.ts'
import { DesktopHosts, DesktopHostSwitchError, DesktopHostAddError, DesktopHostEditError, DesktopHostRemoveError, hostIdFromLabel, parseDesktopHostsRequest, type DesktopHostAttachTarget, type SpawnedDesktopHost } from '../src/hosts/desktop-hosts.ts'
import type { HostSecrets } from '../src/hosts/secrets.ts'
import { resolveHostCredential } from '../src/hosts/credentials.ts'
import { HostSessionTable } from '../src/hosts/sessions.ts'

const local: LocalHostEntry = { id: 'local', kind: 'local', label: 'This Mac', runtimeDir: '/opt/old-runtime' }
const spark: RemoteHostEntry = {
  id: 'spark',
  kind: 'remote',
  label: 'Spark',
  origin: 'https://spark.lab.ts.net',
  credential: { kind: 'device-token', ref: 'spark-token' },
  requireTls: true,
  certificateFingerprint: null,
}
const studio: RemoteHostEntry = {
  ...spark,
  id: 'studio',
  label: 'Studio',
  origin: 'https://studio.lab.ts.net',
  credential: { kind: 'remote-cookie', ref: 'studio-cookie' },
}
const plain: RemoteHostEntry = {
  ...spark,
  id: 'plain',
  label: 'Plain HTTP',
  origin: 'http://127.0.0.1:3080',
  requireTls: true,
}

const NOW = '2026-12-04T09:00:00.000Z'

/** Token store that accepts writes and reports nothing; attach tests never read it. */
const noSecrets: HostSecrets = {
  save: async () => {},
  read: async () => null,
  remove: async () => {},
}

/** In-memory token store recording every operation, with optional failures. */
interface FakeSecrets extends HostSecrets {
  readonly values: Map<string, string>
  failSave: unknown
  failRemove: unknown
}

/**
 * Build a token store over an in-memory map.
 * @param initial - Secrets already stored, keyed by Host id.
 * @returns The store; set `failSave` or `failRemove` to exercise failure branches.
 */
function secretStore(initial: Readonly<Record<string, string>> = {}): FakeSecrets {
  const store: FakeSecrets = {
    values: new Map(Object.entries(initial)),
    failSave: undefined,
    failRemove: undefined,
    save: async (hostId, secret) => {
      if (store.failSave !== undefined) throw store.failSave
      store.values.set(hostId, secret)
    },
    read: async hostId => store.values.get(hostId) ?? null,
    remove: async (hostId) => {
      if (store.failRemove !== undefined) throw store.failRemove
      store.values.delete(hostId)
    },
  }
  return store
}

/** Registry double that records saves and can refuse them. */
interface FakeRegistry {
  readonly saved: DesktopHostsDocument[]
  failSave: unknown
  beforeSave: ((document: DesktopHostsDocument) => void) | undefined
  read: () => Promise<DesktopHostsRead>
  save: (document: DesktopHostsDocument) => Promise<void>
}

/**
 * Build a registry double over a fixed read result.
 * @param result - Outcome `read` should return.
 * @returns The double; set `beforeSave` to observe a write before it is recorded.
 */
function registry(result: DesktopHostsRead): FakeRegistry {
  const file: FakeRegistry = {
    saved: [],
    failSave: undefined,
    beforeSave: undefined,
    read: async () => result,
    save: async (document) => {
      if (file.failSave !== undefined) throw file.failSave
      file.beforeSave?.(document)
      file.saved.push(document)
    },
  }
  return file
}

/** Read result for an existing, valid document. */
function ready(document: DesktopHostsDocument, rejected: readonly DesktopHostsRejection[] = []): DesktopHostsRead {
  return { kind: 'ready', document, hosts: document.hosts, rejected }
}

/** Read result for a document with nothing in it yet. */
function emptyDocument(): DesktopHostsDocument {
  return { version: DESKTOP_HOSTS_VERSION, hosts: [], activeHostId: null, openHostIds: [] }
}

/** The Host the shell spawned in these tests. */
function spawned(overrides: Partial<SpawnedDesktopHost> = {}): SpawnedDesktopHost {
  return {
    origin: 'http://127.0.0.1:4100',
    cookie: 'kh-local=launch',
    runtimeDir: '/opt/kh-runtime',
    ...overrides,
  }
}

/**
 * Build a runtime with a fresh session table and deterministic clock.
 * @param file - Registry double.
 * @param authenticate - Cookie exchange used for every Host.
 * @param log - Diagnostic sink.
 * @returns The runtime and the table consumers read.
 */
function runtime(
  file: FakeRegistry,
  authenticate: (target: DesktopHostAttachTarget) => Promise<string> = async () => 'kh-cookie',
  log: (message: string) => void = () => {},
  secrets: HostSecrets = noSecrets,
): { hosts: DesktopHosts; sessions: HostSessionTable } {
  const sessions = new HostSessionTable()
  const hosts = new DesktopHosts({ file, sessions, authenticate, secrets, log, now: () => NOW })
  return { hosts, sessions }
}

describe('DesktopHosts.snapshot', () => {
  it('is empty before the spawned Host is registered', () => {
    const { hosts } = runtime(registry({ kind: 'missing' }))
    expect(hosts.snapshot()).toEqual({ activeHostId: null, hosts: [], rejected: [] })
  })

  it('reports entries as pending while a restart has not re-probed them', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const { hosts } = runtime(file)
    await hosts.start(spawned())
    const settled = file.read
    const gate = Promise.withResolvers<undefined>()
    file.read = async () => {
      await gate.promise
      return settled()
    }
    const restart = hosts.start(spawned())
    expect(hosts.snapshot().hosts.map(host => host.state)).toEqual(['pending', 'pending'])
    gate.resolve(undefined)
    await restart
    expect(hosts.snapshot().hosts.map(host => host.state)).toEqual(['ready', 'ready'])
  })

  it('forgets sessions a restart can no longer attach', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'spark' }))
    const sessions = new HostSessionTable()
    let reachable = true
    const hosts = new DesktopHosts({
      file,
      sessions,
      secrets: noSecrets,
      authenticate: async () => {
        if (!reachable) throw new TypeError('fetch failed')
        return 'kh-spark'
      },
      now: () => NOW,
    })
    await hosts.start(spawned())
    expect(sessions.find('spark')).not.toBeNull()
    reachable = false
    const snapshot = await hosts.start(spawned())
    // A stale cookie must not remain switchable under an id the restart could not attach.
    expect(sessions.find('spark')).toBeNull()
    expect(snapshot.activeHostId).toBe('local')
    expect(snapshot.hosts[1]).toMatchObject({ state: 'unavailable', reason: 'unreachable' })
  })
})

describe('DesktopHosts.start', () => {
  it('creates a local-only registry on first launch and leaves the window on that Host', async () => {
    const file = registry({ kind: 'missing' })
    const { hosts, sessions } = runtime(file)
    const snapshot = await hosts.start(spawned())

    expect(snapshot).toEqual({
      activeHostId: 'local',
      hosts: [{ id: 'local', kind: 'local', label: 'This machine', state: 'ready' }],
      rejected: [],
    })
    expect(file.saved).toEqual([{
      version: DESKTOP_HOSTS_VERSION,
      hosts: [{ id: 'local', kind: 'local', label: 'This machine', runtimeDir: '/opt/kh-runtime', lastUsedAt: NOW }],
      activeHostId: 'local',
      openHostIds: ['local'],
    }])
    expect(sessions.ids()).toEqual(['local'])
    expect(sessions.cookieFor('http://127.0.0.1:4100/api')).toBe('kh-local=launch')
    // The proxy rewrite is the behaviour the window depended on before the registry existed.
    expect(sessions.upgradeHeaders('http://127.0.0.1:4100/events')).toMatchObject({ origin: 'http://127.0.0.1:4100' })
    expect(sessions.upgradeHeaders('https://spark.lab.ts.net/events')).toBeNull()
  })

  it('keeps the persisted local id and takes the spawned facts', async () => {
    const previous: DesktopHostsDocument = {
      version: DESKTOP_HOSTS_VERSION,
      hosts: [{ ...local, id: 'this-box', label: 'Workstation', lastUsedAt: '2026-12-01T00:00:00.000Z' }],
      activeHostId: 'this-box',
      openHostIds: ['this-box'],
    }
    const file = registry(ready(previous))
    const { hosts, sessions } = runtime(file)
    const snapshot = await hosts.start(spawned({ label: 'Workstation (new)' }))

    expect(snapshot.activeHostId).toBe('this-box')
    expect(file.saved).toEqual([{
      version: DESKTOP_HOSTS_VERSION,
      hosts: [{ id: 'this-box', kind: 'local', label: 'Workstation (new)', runtimeDir: '/opt/kh-runtime', lastUsedAt: NOW }],
      activeHostId: 'this-box',
      openHostIds: ['this-box'],
    }])
    expect(sessions.active()?.hostId).toBe('this-box')
  })

  it('does not write when the document would round-trip unchanged', async () => {
    const unchanged: DesktopHostsDocument = {
      version: DESKTOP_HOSTS_VERSION,
      hosts: [{ id: 'local', kind: 'local', label: 'This machine', runtimeDir: '/opt/kh-runtime', lastUsedAt: NOW }],
      activeHostId: 'local',
      openHostIds: ['local'],
    }
    const file = registry(ready(unchanged))
    const { hosts } = runtime(file)
    await hosts.start(spawned())
    expect(file.saved).toEqual([])
  })

  it('registers an authenticated remote Host beside the spawned one', async () => {
    const authenticate = vi.fn(async () => 'kh-spark-cookie')
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const sessions = new HostSessionTable()
    const hosts = new DesktopHosts({
      file, sessions, secrets: noSecrets, authenticate, log: () => {}, now: () => NOW,
    })
    const snapshot = await hosts.start(spawned())

    expect(authenticate).toHaveBeenCalledWith({
      hostId: 'spark',
      origin: 'https://spark.lab.ts.net',
      credential: { kind: 'device-token', ref: 'spark-token' },
    })
    expect(snapshot.hosts).toEqual([
      { id: 'local', kind: 'local', label: 'This Mac', state: 'ready' },
      { id: 'spark', kind: 'remote', label: 'Spark', state: 'ready' },
    ])
    // The cookie stays bound to the origin that issued it.
    expect(sessions.cookieFor('https://spark.lab.ts.net/api')).toBe('kh-spark-cookie')
    expect(sessions.cookieFor('http://127.0.0.1:4100/api')).toBe('kh-local=launch')
    expect(file.saved[0]?.hosts[1]).toMatchObject({ id: 'spark', lastSeenAt: NOW })
    expect(snapshot.activeHostId).toBe('local')
  })

  it('exchanges a legacy launch token for a stored cookie and reconnects with that cookie after a restart', async () => {
    const store = secretStore({ spark: 'launch-token' })
    const authenticate = vi.fn(async () => 'kh-spark-cookie')
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const { hosts } = runtime(file, authenticate, () => {}, store)
    const first = await hosts.start(spawned())
    expect(first.hosts[1]).toMatchObject({ state: 'ready' })
    expect(authenticate).toHaveBeenCalledWith({
      hostId: 'spark', origin: 'https://spark.lab.ts.net',
      credential: { kind: 'device-token', ref: 'spark-token' },
    })
    expect(store.values.get('spark')).toBe('kh-spark-cookie')
    const persisted = file.saved.at(-1)
    if (persisted === undefined) throw new Error('registry was not saved')
    expect(persisted.hosts[1]).toMatchObject({ credential: { kind: 'remote-cookie', ref: 'spark-token' } })

    const restartedSessions = new HostSessionTable()
    const restartedAuthenticate = vi.fn(async () => 'kh-spark-cookie')
    const restarted = new DesktopHosts({
      file: registry(ready(persisted)), sessions: restartedSessions, secrets: store,
      authenticate: restartedAuthenticate, now: () => NOW,
    })
    const second = await restarted.start(spawned())
    expect(second.hosts[1]).toMatchObject({ state: 'ready' })
    expect(restartedAuthenticate).toHaveBeenCalledWith({
      hostId: 'spark', origin: 'https://spark.lab.ts.net',
      credential: { kind: 'remote-cookie', ref: 'spark-token' },
    })
    expect(store.values.get('spark')).toBe('kh-spark-cookie')
    expect(restartedSessions.cookieFor('https://spark.lab.ts.net/api')).toBe('kh-spark-cookie')
  })

  it('keeps the ready session and launch token when the issued cookie cannot be stored', async () => {
    const log = vi.fn<(message: string) => void>()
    const store = secretStore({ spark: 'launch-token' })
    store.failSave = new Error('keychain unavailable')
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const { hosts, sessions } = runtime(file, async () => 'kh-spark-cookie', log, store)
    const snapshot = await hosts.start(spawned())
    expect(snapshot.hosts[1]).toMatchObject({ state: 'ready' })
    expect(store.values.get('spark')).toBe('launch-token')
    expect(file.saved.at(-1)?.hosts[1]).toMatchObject({ credential: { kind: 'device-token', ref: 'spark-token' } })
    expect(sessions.cookieFor('https://spark.lab.ts.net/api')).toBe('kh-spark-cookie')
    expect(log).toHaveBeenCalledWith('desktop host spark browser session could not be stored: keychain unavailable')
  })

  it('restores the launch token when the registry cannot persist the cookie migration', async () => {
    const log = vi.fn<(message: string) => void>()
    const store = secretStore({ spark: 'launch-token' })
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    file.failSave = new Error('disk full')
    const { hosts, sessions } = runtime(file, async () => 'kh-spark-cookie', log, store)
    const snapshot = await hosts.start(spawned())
    expect(snapshot.hosts[1]).toMatchObject({ state: 'ready' })
    expect(store.values.get('spark')).toBe('launch-token')
    expect(sessions.cookieFor('https://spark.lab.ts.net/api')).toBe('kh-spark-cookie')
    expect(log).toHaveBeenCalledWith('desktop hosts registry could not be saved: disk full')
  })

  it('keeps the window opening when a remote Host cannot be attached', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({
      ...emptyDocument(), hosts: [local, spark, studio, plain], activeHostId: 'local',
    }))
    const authenticate = vi.fn(async (target: { hostId: string }) => {
      if (target.hostId === 'spark') throw new TypeError('fetch failed')
      throw new Error('Desktop Host authentication failed')
    })
    const { hosts, sessions } = runtime(file, authenticate, log)
    const snapshot = await hosts.start(spawned())

    expect(snapshot.activeHostId).toBe('local')
    expect(snapshot.hosts.map(host => [host.id, host.state, host.reason])).toEqual([
      ['local', 'ready', undefined],
      ['spark', 'unavailable', 'unreachable'],
      ['studio', 'unavailable', 'authentication'],
      ['plain', 'unavailable', 'refused'],
    ])
    expect(sessions.ids()).toEqual(['local'])
    expect(log.mock.calls.map(([message]) => message)).toEqual([
      // A refused origin needs no network round-trip, so it is recorded before the others settle.
      'desktop host plain is unavailable: its registered origin is not permitted for attach',
      'desktop host spark is unavailable: it could not be reached',
      'desktop host studio is unavailable: it refused authentication',
    ])
    expect(log.mock.calls.flat().join(' ')).not.toContain('kh-local=launch')
  })

  it('surfaces a declared credential with no stored secret as authentication', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const store = secretStore()
    const { hosts } = runtime(file, async target =>
      (await resolveHostCredential(target, store)) ?? 'kh-local', log, store)
    const snapshot = await hosts.start(spawned())
    expect(snapshot.hosts[1]).toMatchObject({ state: 'unavailable', reason: 'authentication' })
    expect(log).toHaveBeenCalledWith('desktop host spark is unavailable: it refused authentication')
  })

  it('treats a non-Error rejection from the authenticator as an authentication failure', async () => {
    const authenticate = async (): Promise<string> => {
      throw 'denied'
    }
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const { hosts } = runtime(file, authenticate)
    expect((await hosts.start(spawned())).hosts[1]).toMatchObject({ state: 'unavailable', reason: 'authentication' })
  })

  it('activates the persisted remote Host once it has a session', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'spark' }))
    const { hosts, sessions } = runtime(file)
    const snapshot = await hosts.start(spawned())
    expect(snapshot.activeHostId).toBe('spark')
    expect(sessions.active()?.origin).toBe('https://spark.lab.ts.net')
    expect(sessions.upgradeHeaders('https://spark.lab.ts.net/events')).toMatchObject({ cookie: 'kh-cookie' })
  })

  it('repairs a persisted selection whose Host has no session', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'spark' }))
    const authenticate = async (): Promise<string> => { throw new TypeError('fetch failed') }
    const { hosts } = runtime(file, authenticate, log)
    const snapshot = await hosts.start(spawned())

    expect(snapshot.activeHostId).toBe('local')
    expect(file.saved[0]?.activeHostId).toBe('local')
    expect(log).toHaveBeenCalledWith('desktop host spark has no session; activating local')
  })

  it('adds the spawned Host to a registry that only lists remotes', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [spark], activeHostId: null }))
    const { hosts } = runtime(file)
    const snapshot = await hosts.start(spawned())
    expect(snapshot.hosts.map(host => host.id)).toEqual(['local', 'spark'])
    expect(snapshot.activeHostId).toBe('local')
  })

  it('surfaces dropped entries and keeps the document it could read', async () => {
    const log = vi.fn<(message: string) => void>()
    const rejected: readonly DesktopHostsRejection[] = [
      { index: 1, id: 'BAD', reason: 'id' },
      { index: 2, id: null, reason: 'kind' },
    ]
    const document: DesktopHostsDocument = {
      ...emptyDocument(), hosts: [local], activeHostId: 'local', openHostIds: ['local'],
    }
    const file = registry({ kind: 'ready', document, hosts: [local], rejected })
    const { hosts } = runtime(file, undefined, log)
    const snapshot = await hosts.start(spawned())

    expect(snapshot.rejected).toEqual(rejected)
    expect(log.mock.calls.map(([message]) => message)).toEqual([
      'desktop hosts registry dropped entry 1 (BAD): id',
      'desktop hosts registry dropped entry 2: kind',
    ])
  })

  it('marks a later local entry as not spawnable without dropping it', async () => {
    const log = vi.fn<(message: string) => void>()
    // The first local entry is the one this shell serves; a hand-added second one never spawns.
    const secondLocal: LocalHostEntry = { ...local, id: 'new-box', label: 'New box' }
    const file = registry(ready({ ...emptyDocument(), hosts: [local, secondLocal], activeHostId: 'local' }))
    const { hosts } = runtime(file, undefined, log)
    const snapshot = await hosts.start(spawned())

    expect(snapshot.hosts).toEqual([
      { id: 'local', kind: 'local', label: 'This Mac', state: 'ready' },
      { id: 'new-box', kind: 'local', label: 'New box', state: 'unavailable', reason: 'not-spawned' },
    ])
    expect(snapshot.activeHostId).toBe('local')
    expect(log).toHaveBeenCalledWith('desktop host new-box is unavailable: this shell only spawns local')
    await expect(hosts.switchTo('new-box')).rejects.toMatchObject({ reason: 'unavailable' })
  })

  it('falls back to a local-only registry when the file is corrupt, without overwriting it', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry({
      kind: 'error',
      error: new DesktopHostsFileError({ kind: 'invalid', reason: 'json' }, '/userData/desktop/hosts.json'),
    })
    const { hosts } = runtime(file, undefined, log)
    const snapshot = await hosts.start(spawned())

    expect(snapshot.hosts).toEqual([{ id: 'local', kind: 'local', label: 'This machine', state: 'ready' }])
    expect(file.saved).toEqual([])
    expect(log).toHaveBeenCalledWith('desktop hosts registry could not be read: desktop hosts registry validation failed')
  })

  it('opens the window even when the registry cannot be written', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry({ kind: 'missing' })
    file.failSave = new Error('desktop hosts registry write failed')
    const { hosts } = runtime(file, undefined, log)
    expect((await hosts.start(spawned())).activeHostId).toBe('local')
    expect(log).toHaveBeenCalledWith('desktop hosts registry could not be saved: desktop hosts registry write failed')
  })

  it('reports a non-Error save failure without inventing a message', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry({ kind: 'missing' })
    file.failSave = 'disk on fire'
    const { hosts } = runtime(file, undefined, log)
    await hosts.start(spawned())
    expect(log).toHaveBeenCalledWith('desktop hosts registry could not be saved: unknown error')
  })

  it('refuses a spawned origin that is not normalized', async () => {
    const { hosts } = runtime(registry({ kind: 'missing' }))
    await expect(hosts.start(spawned({ origin: 'http://127.0.0.1:4100/app' }))).rejects.toBeInstanceOf(TypeError)
  })

  it('defaults diagnostics to the console and timestamps to the clock', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const rejected: readonly DesktopHostsRejection[] = [{ index: 0, id: null, reason: 'kind' }]
    const file = registry({ kind: 'ready', document: emptyDocument(), hosts: [], rejected })
    const sessions = new HostSessionTable()
    const hosts = new DesktopHosts({ file, sessions, secrets: noSecrets, authenticate: async () => 'c' })
    await hosts.start(spawned())
    expect(warn).toHaveBeenCalledWith('desktop hosts registry dropped entry 0: kind')
    expect(file.saved[0]?.hosts.find(entry => entry.kind === 'local')?.lastUsedAt)
      .toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
    warn.mockRestore()
  })
})

describe('DesktopHosts.switchTo', () => {
  /** Runtime holding a ready local Host and one authenticated remote Host. */
  async function attached(): Promise<{ hosts: DesktopHosts; sessions: HostSessionTable; file: FakeRegistry }> {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const sessions = new HostSessionTable()
    const hosts = new DesktopHosts({ file, sessions, secrets: noSecrets, authenticate: async () => 'kh-remote', now: () => NOW })
    await hosts.start(spawned())
    file.saved.length = 0
    return { hosts, sessions, file }
  }

  it('persists the choice before activating it', async () => {
    const { hosts, sessions, file } = await attached()
    const activeDuringSave: string[] = []
    file.beforeSave = () => { activeDuringSave.push(sessions.active()?.hostId ?? 'none') }
    const snapshot = await hosts.switchTo('spark')
    expect(activeDuringSave).toEqual(['local'])
    expect(snapshot.activeHostId).toBe('spark')
    expect(sessions.active()?.origin).toBe('https://spark.lab.ts.net')
    expect(file.saved.at(-1)?.activeHostId).toBe('spark')
  })

  it('refuses an id the registry does not know', async () => {
    const { hosts, sessions, file } = await attached()
    await expect(hosts.switchTo('ghost')).rejects.toBeInstanceOf(DesktopHostSwitchError)
    await expect(hosts.switchTo('ghost')).rejects.toMatchObject({ hostId: 'ghost', reason: 'unknown' })
    await expect(hosts.switchTo('ghost')).rejects.toThrow('desktop hosts registry does not know host ghost')
    expect(sessions.active()?.hostId).toBe('local')
    expect(file.saved).toEqual([])
  })

  it('refuses a registered Host that has no session', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const authenticate = async (): Promise<string> => { throw new TypeError('fetch failed') }
    const { hosts, sessions } = runtime(file, authenticate)
    await hosts.start(spawned())
    await expect(hosts.switchTo('spark')).rejects.toMatchObject({ reason: 'unavailable' })
    await expect(hosts.switchTo('spark')).rejects.toThrow('desktop host spark has no session')
    expect(sessions.active()?.hostId).toBe('local')
  })

  it('leaves the previous Host active when the registry cannot be written', async () => {
    const { hosts, sessions, file } = await attached()
    file.failSave = new Error('desktop hosts registry write failed')
    await expect(hosts.switchTo('spark')).rejects.toThrow('desktop hosts registry write failed')
    expect(sessions.active()?.hostId).toBe('local')
    expect(hosts.snapshot().activeHostId).toBe('local')
    file.failSave = undefined
    expect((await hosts.switchTo('spark')).activeHostId).toBe('spark')
  })
})

describe('DesktopHosts.dispatch', () => {
  it('answers list and active with the same snapshot', async () => {
    const { hosts } = runtime(registry({ kind: 'missing' }))
    await hosts.start(spawned())
    const listed = await hosts.dispatch({ operation: 'list' })
    expect(listed).toEqual(await hosts.dispatch({ operation: 'active' }))
    expect(listed.activeHostId).toBe('local')
  })

  it('switches through the same channel', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const sessions = new HostSessionTable()
    const hosts = new DesktopHosts({ file, sessions, secrets: noSecrets, authenticate: async () => 'c', now: () => NOW })
    await hosts.start(spawned())
    expect((await hosts.dispatch({ operation: 'switch', hostId: 'spark' })).activeHostId).toBe('spark')
  })
})

describe('DesktopHosts.addRemoteHost', () => {
  /** Runtime holding only the spawned Host, with a recording token store. */
  async function fresh(): Promise<{ hosts: DesktopHosts; sessions: HostSessionTable; file: FakeRegistry; store: FakeSecrets }> {
    const file = registry(ready({ ...emptyDocument(), hosts: [local], activeHostId: 'local', openHostIds: ['local'] }))
    const store = secretStore()
    const { hosts, sessions } = runtime(file, async () => 'kh-new', () => {}, store)
    await hosts.start(spawned())
    file.saved.length = 0
    return { hosts, sessions, file, store }
  }

  it('stores the token, writes the entry, attaches, and retains the issued cookie', async () => {
    const { hosts, sessions, file, store } = await fresh()
    const snapshot = await hosts.addRemoteHost({
      label: 'Spark Lab', origin: 'https://spark.lab.ts.net/', token: '  tok-123  ', allowPlainHttp: false,
    })

    expect(store.values.get('spark-lab')).toBe('kh-new')
    expect(snapshot.hosts).toEqual([
      { id: 'local', kind: 'local', label: 'This Mac', state: 'ready' },
      { id: 'spark-lab', kind: 'remote', label: 'Spark Lab', state: 'ready' },
    ])
    expect(file.saved[0]?.hosts[1]).toEqual({
      id: 'spark-lab', kind: 'remote', label: 'Spark Lab',
      origin: 'https://spark.lab.ts.net',
      credential: { kind: 'device-token', ref: 'spark-lab' },
      requireTls: true, certificateFingerprint: null,
    })
    expect(file.saved.at(-1)?.hosts[1]).toMatchObject({
      credential: { kind: 'remote-cookie', ref: 'spark-lab' }, lastSeenAt: NOW,
    })
    expect(sessions.cookieFor('https://spark.lab.ts.net/api')).toBe('kh-new')
  })

  it.each([
    ['an empty label', { label: '  ', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false }, 'label'],
    ['an overlong label', { label: 'x'.repeat(81), origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false }, 'label'],
    ['a relative origin', { label: 'Spark', origin: '/relative', token: 't', allowPlainHttp: false }, 'origin'],
    ['an origin with a path', { label: 'Spark', origin: 'https://spark.lab.ts.net/app', token: 't', allowPlainHttp: false }, 'origin'],
    ['an empty token', { label: 'Spark', origin: 'https://spark.lab.ts.net', token: '  ', allowPlainHttp: false }, 'token'],
  ])('refuses %s before writing anything', async (_name, input, problem) => {
    const { hosts, file, store } = await fresh()
    await expect(hosts.addRemoteHost(input)).rejects.toBeInstanceOf(DesktopHostAddError)
    await expect(hosts.addRemoteHost(input)).rejects.toMatchObject({ problem })
    expect(file.saved).toEqual([])
    expect(store.values.size).toBe(0)
  })

  it('refuses a label whose id is already registered', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const store = secretStore()
    const { hosts } = runtime(file, undefined, () => {}, store)
    await hosts.start(spawned())
    file.saved.length = 0
    await expect(hosts.addRemoteHost({
      label: 'Spark', origin: 'https://other.lab.ts.net', token: 't', allowPlainHttp: false,
    })).rejects.toMatchObject({ problem: 'duplicate-id' })
    expect(file.saved).toEqual([])
    expect(store.values.size).toBe(0)
  })

  it('refuses an origin another remote Host already owns', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const { hosts } = runtime(file)
    await hosts.start(spawned())
    file.saved.length = 0
    await expect(hosts.addRemoteHost({
      label: 'Another Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false,
    })).rejects.toMatchObject({ problem: 'duplicate-origin' })
    expect(file.saved).toEqual([])
  })

  it('writes no entry when the token cannot be stored', async () => {
    const { hosts, file, store } = await fresh()
    store.failSave = new Error('keychain unavailable')
    await expect(hosts.addRemoteHost({
      label: 'Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false,
    })).rejects.toThrow('keychain unavailable')
    expect(file.saved).toEqual([])
    expect(hosts.snapshot().hosts).toHaveLength(1)
  })

  it('keeps the original registry failure when cleanup also fails', async () => {
    const { hosts, file, store } = await fresh()
    file.failSave = new Error('disk full')
    store.failRemove = new Error('cannot delete')
    await expect(hosts.addRemoteHost({
      label: 'Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false,
    })).rejects.toThrow('disk full')
    expect(store.values.has('spark')).toBe(true)
  })

  it('removes the stored token when the registry write fails', async () => {
    const { hosts, file, store } = await fresh()
    file.failSave = new Error('disk full')
    await expect(hosts.addRemoteHost({
      label: 'Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false,
    })).rejects.toThrow('disk full')
    expect(store.values.has('spark')).toBe(false)
    expect(hosts.snapshot().hosts).toHaveLength(1)
  })

  it('keeps a Host that cannot authenticate, without pretending it was seen', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local], activeHostId: 'local' }))
    const store = secretStore()
    const { hosts } = runtime(file, async () => { throw new Error('denied') }, () => {}, store)
    await hosts.start(spawned())
    file.saved.length = 0
    const snapshot = await hosts.addRemoteHost({
      label: 'Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false,
    })
    expect(snapshot.hosts[1]).toMatchObject({ state: 'unavailable', reason: 'authentication' })
    expect(store.values.get('spark')).toBe('t')
    expect(file.saved).toHaveLength(1)
  })

  it('reports a non-Error lastSeen write failure without inventing a message', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({ ...emptyDocument(), hosts: [local], activeHostId: 'local' }))
    const store = secretStore()
    const { hosts } = runtime(file, async () => 'c', log, store)
    await hosts.start(spawned())
    file.saved.length = 0
    file.beforeSave = () => {
      if (file.saved.length > 0) throw 'disk on fire'
    }
    await hosts.addRemoteHost({ label: 'Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false })
    expect(log).toHaveBeenCalledWith('desktop hosts registry could not be saved: unknown error')
  })

  it('refuses plain HTTP to a network Host until the form records explicit consent', async () => {
    const { hosts, file, store } = await fresh()
    await expect(hosts.addRemoteHost({
      label: 'Spark', origin: 'http://100.101.50.16:3080', token: 't', allowPlainHttp: false,
    })).rejects.toMatchObject({ problem: 'plain-http' })
    expect(file.saved).toEqual([])
    expect(store.values.size).toBe(0)
  })

  it('attaches a plain-HTTP tailnet Host when the form allows it', async () => {
    const { hosts, file } = await fresh()
    const snapshot = await hosts.addRemoteHost({
      label: 'Spark', origin: 'http://100.101.50.16:3080', token: 't', allowPlainHttp: true,
    })
    expect(snapshot.hosts[1]).toMatchObject({ id: 'spark', state: 'ready' })
    expect(file.saved[0]?.hosts[1]).toMatchObject({ origin: 'http://100.101.50.16:3080', requireTls: false })
  })

  it('keeps the ready Host when only the lastSeen write fails', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({ ...emptyDocument(), hosts: [local], activeHostId: 'local' }))
    const store = secretStore()
    const { hosts } = runtime(file, async () => 'c', log, store)
    await hosts.start(spawned())
    file.saved.length = 0
    file.beforeSave = () => {
      if (file.saved.length > 0) throw new Error('disk full')
    }
    const snapshot = await hosts.addRemoteHost({
      label: 'Spark', origin: 'https://spark.lab.ts.net', token: 't', allowPlainHttp: false,
    })
    expect(snapshot.hosts[1]).toMatchObject({ state: 'ready' })
    expect(log).toHaveBeenCalledWith('desktop hosts registry could not be saved: disk full')
    expect(store.values.get('spark')).toBe('t')
  })
})

describe('DesktopHosts.editRemoteHost', () => {
  /** Runtime with the spawned Host, Spark, and a stored token, ready for edits. */
  async function editable(overrides: {
    activeHostId?: string
    authenticate?: (target: DesktopHostAttachTarget) => Promise<string>
  } = {}): Promise<{ hosts: DesktopHosts; sessions: HostSessionTable; file: FakeRegistry; store: FakeSecrets }> {
    const file = registry(ready({
      ...emptyDocument(), hosts: [local, spark], activeHostId: overrides.activeHostId ?? 'local', openHostIds: ['local'],
    }))
    const store = secretStore({ spark: 'secret' })
    const { hosts, sessions } = runtime(file, overrides.authenticate ?? (async () => 'c'), () => {}, store)
    await hosts.start(spawned())
    file.saved.length = 0
    return { hosts, sessions, file, store }
  }

  it('renames a remote Host and re-attaches it without a restart or a credential rewrite', async () => {
    const { hosts, sessions, file, store } = await editable()
    const snapshot = await hosts.editRemoteHost('spark', {
      label: '  Spark Lab  ', origin: 'https://spark.lab.ts.net', token: '   ', allowPlainHttp: false,
    })
    expect(snapshot.hosts[1]).toEqual({ id: 'spark', kind: 'remote', label: 'Spark Lab', state: 'ready' })
    expect(store.values.get('spark')).toBe('c')
    expect(file.saved[0]?.hosts[1]).toMatchObject({
      id: 'spark', kind: 'remote', label: 'Spark Lab', origin: 'https://spark.lab.ts.net', requireTls: true,
      credential: { kind: 'remote-cookie', ref: 'spark-token' }, certificateFingerprint: null,
    })
    expect(file.saved.at(-1)?.hosts[1]).toMatchObject({ lastSeenAt: NOW })
    expect(sessions.cookieFor('https://spark.lab.ts.net/api')).toBe('c')
  })

  it('exchanges a replacement token and stores the new cookie, not the token', async () => {
    const cookies = ['cookie-one', 'cookie-two']
    const authenticate = vi.fn(async () => cookies.shift() ?? 'cookie')
    const { hosts, file, store } = await editable({ authenticate })
    expect(store.values.get('spark')).toBe('cookie-one')
    await hosts.editRemoteHost('spark', {
      label: 'Spark', origin: 'https://spark.lab.ts.net', token: ' fresh ', allowPlainHttp: false,
    })
    expect(authenticate).toHaveBeenLastCalledWith({
      hostId: 'spark', origin: 'https://spark.lab.ts.net',
      credential: { kind: 'device-token', ref: 'spark-token' },
    })
    expect(store.values.get('spark')).toBe('cookie-two')
    expect(file.saved.at(-1)?.hosts[1]).toMatchObject({
      credential: { kind: 'remote-cookie', ref: 'spark-token' }, lastSeenAt: NOW,
    })
  })

  it('records plain-HTTP consent on an http Host and attaches it', async () => {
    const legacy: RemoteHostEntry = { ...spark, origin: 'http://100.101.50.16:3080', requireTls: true }
    const file = registry(ready({ ...emptyDocument(), hosts: [local, legacy], activeHostId: 'local' }))
    const store = secretStore({ spark: 'secret' })
    const { hosts, sessions } = runtime(file, async () => 'c', () => {}, store)
    await hosts.start(spawned())
    expect(hosts.snapshot().hosts[1]).toMatchObject({ state: 'unavailable', reason: 'refused' })
    expect(hosts.editForm('spark')).toEqual({
      label: 'Spark', origin: 'http://100.101.50.16:3080', allowPlainHttp: false,
    })
    file.saved.length = 0
    const snapshot = await hosts.editRemoteHost('spark', {
      label: 'Spark', origin: 'http://100.101.50.16:3080', token: '', allowPlainHttp: true,
    })
    expect(snapshot.hosts[1]).toMatchObject({ state: 'ready' })
    expect(file.saved[0]?.hosts[1]).toMatchObject({
      origin: 'http://100.101.50.16:3080', requireTls: false,
    })
    expect(sessions.cookieFor('http://100.101.50.16:3080/api')).toBe('c')
    expect(hosts.editForm('spark')).toEqual({
      label: 'Spark', origin: 'http://100.101.50.16:3080', allowPlainHttp: true,
    })
  })

  it('refuses an http origin without plain-HTTP consent and leaves storage untouched', async () => {
    const { hosts, file, store } = await editable()
    await expect(hosts.editRemoteHost('spark', {
      label: 'Spark', origin: 'http://100.101.50.16:3080', token: 'new', allowPlainHttp: false,
    })).rejects.toBeInstanceOf(DesktopHostEditError)
    await expect(hosts.editRemoteHost('spark', {
      label: 'Spark', origin: 'http://100.101.50.16:3080', token: 'new', allowPlainHttp: false,
    })).rejects.toMatchObject({ hostId: 'spark', problem: 'plain-http' })
    expect(file.saved).toEqual([])
    expect(store.values.get('spark')).toBe('c')
  })

  it.each([
    ['an empty label', { label: ' ', origin: 'https://spark.lab.ts.net', token: '', allowPlainHttp: false }, 'label'],
    ['an overlong label', { label: 'x'.repeat(81), origin: 'https://spark.lab.ts.net', token: '', allowPlainHttp: false }, 'label'],
    ['a relative origin', { label: 'Spark', origin: '/relative', token: '', allowPlainHttp: false }, 'origin'],
    ['an origin with a path', { label: 'Spark', origin: 'https://spark.lab.ts.net/app', token: '', allowPlainHttp: false }, 'origin'],
  ] as const)('refuses %s before writing anything', async (_name, input, problem) => {
    const { hosts, file, store } = await editable()
    await expect(hosts.editRemoteHost('spark', input)).rejects.toMatchObject({ hostId: 'spark', problem })
    expect(file.saved).toEqual([])
    expect(store.values.get('spark')).toBe('c')
  })

  it('refuses unknown and local ids for both the form read and the submission', async () => {
    const { hosts, file } = await editable()
    expect(() => hosts.editForm('ghost')).toThrow(DesktopHostEditError)
    expect(() => hosts.editForm('local')).toThrow(DesktopHostEditError)
    await expect(hosts.editRemoteHost('ghost', {
      label: 'Ghost', origin: 'https://ghost.lab.ts.net', token: '', allowPlainHttp: false,
    })).rejects.toMatchObject({ hostId: 'ghost', problem: 'unknown' })
    await expect(hosts.editRemoteHost('local', {
      label: 'Local', origin: 'https://local.lab.ts.net', token: '', allowPlainHttp: false,
    })).rejects.toMatchObject({ hostId: 'local', problem: 'local' })
    expect(file.saved).toEqual([])
  })

  it('refuses an origin another remote Host already owns', async () => {
    const file = registry(ready({
      ...emptyDocument(), hosts: [local, spark, studio], activeHostId: 'local',
    }))
    const { hosts } = runtime(file)
    await hosts.start(spawned())
    file.saved.length = 0
    await expect(hosts.editRemoteHost('spark', {
      label: 'Spark', origin: 'https://studio.lab.ts.net', token: '', allowPlainHttp: false,
    })).rejects.toMatchObject({ hostId: 'spark', problem: 'duplicate-origin' })
    expect(file.saved).toEqual([])
  })

  it('keeps the registry unchanged when the new token cannot be stored', async () => {
    const { hosts, file, store } = await editable()
    store.failSave = new Error('keychain unavailable')
    await expect(hosts.editRemoteHost('spark', {
      label: 'Spark Lab', origin: 'https://spark.lab.ts.net', token: 'new', allowPlainHttp: false,
    })).rejects.toThrow('keychain unavailable')
    expect(file.saved).toEqual([])
    expect(store.values.get('spark')).toBe('c')
  })

  it('restores the previous cookie when the registry write fails', async () => {
    const { hosts, file, store } = await editable()
    file.failSave = new Error('disk full')
    await expect(hosts.editRemoteHost('spark', {
      label: 'Spark Lab', origin: 'https://spark.lab.ts.net', token: 'new', allowPlainHttp: false,
    })).rejects.toThrow('disk full')
    expect(store.values.get('spark')).toBe('c')
    expect(hosts.snapshot().hosts[1]).toMatchObject({ label: 'Spark', state: 'ready' })
  })

  it('clears the old lastSeen once the origin changes and stamps the new one after attach', async () => {
    const seen: RemoteHostEntry = { ...spark, lastSeenAt: '2026-12-01T00:00:00.000Z' }
    const file = registry(ready({ ...emptyDocument(), hosts: [local, seen], activeHostId: 'local' }))
    const store = secretStore({ spark: 'secret' })
    const { hosts } = runtime(file, async () => 'c', () => {}, store)
    await hosts.start(spawned())
    file.saved.length = 0
    await hosts.editRemoteHost('spark', {
      label: 'Spark', origin: 'https://spark2.lab.ts.net', token: '', allowPlainHttp: false,
    })
    expect(file.saved[0]?.hosts[1]).not.toHaveProperty('lastSeenAt')
    expect(file.saved.at(-1)?.hosts[1]).toMatchObject({ lastSeenAt: NOW })
  })

  it('keeps the new settings and drops the session when the re-attach fails', async () => {
    let reachable = true
    const { hosts, sessions, file } = await editable({
      authenticate: async () => { if (!reachable) throw new Error('denied'); return 'c' },
    })
    reachable = false
    const snapshot = await hosts.editRemoteHost('spark', {
      label: 'Spark Lab', origin: 'https://spark.lab.ts.net', token: '', allowPlainHttp: false,
    })
    expect(snapshot.hosts[1]).toMatchObject({ label: 'Spark Lab', state: 'unavailable', reason: 'authentication' })
    expect(sessions.find('spark')).toBeNull()
    expect(file.saved[0]?.hosts[1]).toMatchObject({ label: 'Spark Lab' })
  })

  it('keeps the active Host active when its edit re-attaches', async () => {
    const { hosts, sessions } = await editable({ activeHostId: 'spark' })
    const snapshot = await hosts.editRemoteHost('spark', {
      label: 'Spark Lab', origin: 'https://spark.lab.ts.net', token: '', allowPlainHttp: false,
    })
    expect(snapshot.activeHostId).toBe('spark')
    expect(sessions.active()?.hostId).toBe('spark')
  })

  it('returns to the spawned Host when the active Host fails to re-attach', async () => {
    let reachable = true
    const { hosts, sessions, file } = await editable({
      activeHostId: 'spark',
      authenticate: async () => { if (!reachable) throw new Error('denied'); return 'c' },
    })
    expect(hosts.snapshot().activeHostId).toBe('spark')
    reachable = false
    const snapshot = await hosts.editRemoteHost('spark', {
      label: 'Spark Lab', origin: 'https://spark.lab.ts.net', token: '', allowPlainHttp: false,
    })
    expect(snapshot.activeHostId).toBe('local')
    expect(sessions.active()?.hostId).toBe('local')
    expect(file.saved.at(-1)).toMatchObject({ activeHostId: 'local' })
  })
})

describe('DesktopHosts.removeRemoteHost', () => {
  /** Runtime holding a local Host and an attached remote Host. */
  async function attached(): Promise<{ hosts: DesktopHosts; sessions: HostSessionTable; file: FakeRegistry; store: FakeSecrets }> {
    const file = registry(ready({
      ...emptyDocument(), hosts: [local, spark], activeHostId: 'local', openHostIds: ['local', 'spark'],
    }))
    const store = secretStore({ spark: 'secret' })
    const { hosts, sessions } = runtime(file, async () => 'c', () => {}, store)
    await hosts.start(spawned())
    file.saved.length = 0
    return { hosts, sessions, file, store }
  }

  it('removes the entry, its session, and its secret together', async () => {
    const { hosts, sessions, file, store } = await attached()
    const snapshot = await hosts.removeRemoteHost('spark')
    expect(snapshot.hosts.map(host => host.id)).toEqual(['local'])
    expect(sessions.find('spark')).toBeNull()
    expect(store.values.has('spark')).toBe(false)
    expect(file.saved.at(-1)).toMatchObject({ openHostIds: ['local'] })
    expect(file.saved.at(-1)?.hosts.map(host => host.id)).toEqual(['local'])
  })

  it('refuses unknown, local, and active Hosts', async () => {
    const { hosts, file } = await attached()
    await expect(hosts.removeRemoteHost('ghost')).rejects.toBeInstanceOf(DesktopHostRemoveError)
    await expect(hosts.removeRemoteHost('ghost')).rejects.toMatchObject({ hostId: 'ghost', problem: 'unknown' })
    await expect(hosts.removeRemoteHost('local')).rejects.toMatchObject({ problem: 'local' })
    await expect(hosts.removeRemoteHost('spark')).resolves.toMatchObject({ activeHostId: 'local' })
    await expect(hosts.removeRemoteHost('spark')).rejects.toMatchObject({ problem: 'unknown' })
    expect(file.saved).toHaveLength(1)
  })

  it('refuses the Host the window currently proxies to', async () => {
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'spark' }))
    const store = secretStore({ spark: 'secret' })
    const { hosts } = runtime(file, async () => 'c', () => {}, store)
    await hosts.start(spawned())
    await expect(hosts.removeRemoteHost('spark')).rejects.toMatchObject({ problem: 'active' })
    expect(hosts.snapshot().hosts.map(host => host.id)).toEqual(['local', 'spark'])
  })

  it('keeps the entry and secret when the registry cannot be written', async () => {
    const { hosts, file } = await attached()
    file.failSave = new Error('disk full')
    await expect(hosts.removeRemoteHost('spark')).rejects.toThrow('disk full')
    expect(hosts.snapshot().hosts.map(host => host.id)).toEqual(['local', 'spark'])
    expect(file.saved).toEqual([])
  })

  it('reports a non-Error secret removal failure without inventing a message', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const store = secretStore({ spark: 'secret' })
    const { hosts } = runtime(file, async () => 'c', log, store)
    await hosts.start(spawned())
    store.failRemove = 'gone wrong'
    await hosts.removeRemoteHost('spark')
    expect(log).toHaveBeenCalledWith('desktop host secret could not be removed: unknown error')
  })

  it('logs a secret that cannot be deleted but still forgets the Host', async () => {
    const log = vi.fn<(message: string) => void>()
    const file = registry(ready({ ...emptyDocument(), hosts: [local, spark], activeHostId: 'local' }))
    const store = secretStore({ spark: 'secret' })
    const { hosts } = runtime(file, async () => 'c', log, store)
    await hosts.start(spawned())
    store.failRemove = new Error('permission denied')
    expect((await hosts.removeRemoteHost('spark')).hosts.map(host => host.id)).toEqual(['local'])
    expect(log).toHaveBeenCalledWith('desktop host secret could not be removed: permission denied')
  })
})

describe('hostIdFromLabel', () => {
  it.each([
    ['Spark Lab', 'https://spark.lab.ts.net', 'spark-lab'],
    ['  --Box--  ', 'https://spark.lab.ts.net', 'box'],
    ['Лаборатория', 'https://10.0.0.5', '10-0-0-5'],
    ['Лаборатория', 'http://[::1]:3080', '1'],
    ['Лаборатория', 'http://[::]:3080', 'host'],
    ['x'.repeat(80), 'https://spark.lab.ts.net', 'x'.repeat(64)],
  ])('derives %s as %s', (label, origin, expected) => {
    expect(hostIdFromLabel(label, origin)).toBe(expected)
  })
})

describe('parseDesktopHostsRequest', () => {
  it('accepts the three operations', () => {
    expect(parseDesktopHostsRequest({ operation: 'list' })).toEqual({ operation: 'list' })
    expect(parseDesktopHostsRequest({ operation: 'active' })).toEqual({ operation: 'active' })
    expect(parseDesktopHostsRequest({ operation: 'switch', hostId: 'spark' }))
      .toEqual({ operation: 'switch', hostId: 'spark' })
  })

  it('rejects payloads the channel does not serve', () => {
    for (const value of [null, 'list', 7, {}, { operation: 'remove' }, { operation: 'switch' },
      { operation: 'switch', hostId: '' }, { operation: 'switch', hostId: 42 }]) {
      expect(() => parseDesktopHostsRequest(value)).toThrow(TypeError)
    }
    expect(() => parseDesktopHostsRequest({ operation: 'switch' })).toThrow('desktop hosts switch requires a host id')
    expect(() => parseDesktopHostsRequest({ operation: 'remove' }))
      .toThrow('desktop hosts request names an unknown operation')
    expect(() => parseDesktopHostsRequest(null)).toThrow('desktop hosts request must be an object')
  })
})
