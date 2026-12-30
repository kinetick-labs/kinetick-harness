import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DESKTOP_HOSTS_VERSION, DesktopHostsFile, DesktopHostsFileError, isAllowedAttachOrigin, isLoopbackHostname, normalizeHostOrigin, type DesktopHostsDocument, type LocalHostEntry, type RemoteHostEntry } from '../src/hosts/registry.ts'

vi.mock('@kinetick-labs/kh-atomic-write', () => ({ writeFileAtomic: vi.fn() }))
const atomic = await import('@kinetick-labs/kh-atomic-write')

const dirs: string[] = []
afterEach(async () => {
  vi.mocked(atomic.writeFileAtomic).mockReset()
  await Promise.all(dirs.splice(0).map(dir => rm(dir, { recursive: true, force: true })))
})

/** Create a throwaway userData directory. */
async function userData(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'kh-hosts-'))
  dirs.push(dir)
  return dir
}

const local: LocalHostEntry = { id: 'local', kind: 'local', label: 'This Mac', runtimeDir: '/tmp/runtime' }
const remote: RemoteHostEntry = {
  id: 'spark',
  kind: 'remote',
  label: 'Spark',
  origin: 'https://spark.lab.ts.net',
  credential: { kind: 'device-token', ref: 'spark-token' },
  requireTls: true,
  certificateFingerprint: null,
}

/** Write a raw registry file into `dir`. */
async function seed(dir: string, body: unknown): Promise<string> {
  const path = join(dir, 'desktop', 'hosts.json')
  await rm(join(dir, 'desktop'), { recursive: true, force: true })
  await import('node:fs/promises').then(fs => fs.mkdir(join(dir, 'desktop'), { recursive: true }))
  await writeFile(path, typeof body === 'string' ? body : JSON.stringify(body), 'utf8')
  return path
}

describe('normalizeHostOrigin', () => {
  it('normalizes a well-formed origin', () => {
    expect(normalizeHostOrigin('https://SPARK.lab.ts.net:443/')).toBe('https://spark.lab.ts.net')
    expect(normalizeHostOrigin('http://127.0.0.1:3080')).toBe('http://127.0.0.1:3080')
    expect(normalizeHostOrigin('https://[::1]:3080')).toBe('https://[::1]:3080')
  })

  it('rejects anything that is not exactly a bare origin', () => {
    for (const value of ['', 'https://h:8443/path', 'https://user:pw@h', 'https://h?x=1', 'https://h#f',
      'ftp://h', 'not a url']) {
      expect(normalizeHostOrigin(value)).toBeNull()
    }
  })

  it('rejects oversized input and implausible hostnames', () => {
    expect(normalizeHostOrigin(`https://${'a'.repeat(300)}.example`)).toBeNull()
    expect(normalizeHostOrigin(`https://${'a'.repeat(2050)}`)).toBeNull()
    expect(normalizeHostOrigin('https://-bad-.example')).toBeNull()
    expect(normalizeHostOrigin('https://[]')).toBeNull()
  })
})

describe('isLoopbackHostname', () => {
  it('accepts every loopback spelling', () => {
    for (const value of ['127.0.0.1', '::1', '[::1]', 'LOCALHOST', 'localhost.']) {
      expect(isLoopbackHostname(value)).toBe(true)
    }
  })

  it('rejects other addresses', () => {
    for (const value of ['127.0.0.2', '10.0.0.1', 'spark.lab.ts.net']) {
      expect(isLoopbackHostname(value)).toBe(false)
    }
  })
})

describe('isAllowedAttachOrigin', () => {
  it('allows the exact https origin in normal form', () => {
    expect(isAllowedAttachOrigin(remote, 'https://SPARK.lab.ts.net:443')).toBe(true)
  })

  it('refuses a different origin, port, or lookalike host', () => {
    expect(isAllowedAttachOrigin(remote, 'https://spark.lab.ts.net:8443')).toBe(false)
    expect(isAllowedAttachOrigin(remote, 'https://spark.lab.ts.net.evil.com')).toBe(false)
    expect(isAllowedAttachOrigin(remote, 'garbage')).toBe(false)
  })

  it('allows plain http only on an entry that explicitly accepts it', () => {
    const tunnel = { ...remote, origin: 'http://127.0.0.1:3080', requireTls: false }
    expect(isAllowedAttachOrigin(tunnel, 'http://127.0.0.1:3080')).toBe(true)
    expect(isAllowedAttachOrigin({ ...tunnel, requireTls: true }, 'http://127.0.0.1:3080')).toBe(false)
    // A tailnet Host on plain HTTP attaches only after the Edit Host form recorded consent.
    const tailnet = { ...remote, origin: 'http://100.101.50.16:3080', requireTls: false }
    expect(isAllowedAttachOrigin(tailnet, 'http://100.101.50.16:3080')).toBe(true)
    expect(isAllowedAttachOrigin({ ...tailnet, requireTls: true }, 'http://100.101.50.16:3080')).toBe(false)
    // An https origin stays allowed whichever plain-HTTP choice is stored.
    expect(isAllowedAttachOrigin({ ...remote, requireTls: false }, 'https://spark.lab.ts.net')).toBe(true)
  })
})

describe('DesktopHostsFile.read', () => {
  it('reports a missing file without creating anything', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    expect(await file.read()).toEqual({ kind: 'missing' })
  })

  it('reports an unreadable path as a read problem', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    await import('node:fs/promises').then(fs => fs.mkdir(file.path, { recursive: true }))
    const result = await file.read()
    expect(result.kind).toBe('error')
    if (result.kind !== 'error') return
    expect(result.error.problem).toEqual({ kind: 'read' })
    expect(result.error).toBeInstanceOf(DesktopHostsFileError)
    expect(result.error.message).toContain('could not be read')
  })

  it('rejects malformed JSON and non-object roots', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    await seed(dir, '{not json')
    expect(await file.read()).toMatchObject({ kind: 'error', error: { problem: { reason: 'json' } } })
    await seed(dir, 'null')
    expect(await file.read()).toMatchObject({ kind: 'error', error: { problem: { reason: 'structure' } } })
    await seed(dir, '[]')
    expect(await file.read()).toMatchObject({ kind: 'error', error: { problem: { reason: 'structure' } } })
    await seed(dir, { version: DESKTOP_HOSTS_VERSION, hosts: 'nope' })
    expect(await file.read()).toMatchObject({ kind: 'error', error: { problem: { reason: 'structure' } } })
    await seed(dir, { version: '2', hosts: [] })
    expect(await file.read()).toMatchObject({ kind: 'error', error: { problem: { reason: 'version' } } })
  })

  it('never leaks file contents or the document into the error message', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    await seed(dir, '{ "secret": "hunter2" ')
    const result = await file.read()
    expect(result.kind).toBe('error')
    if (result.kind !== 'error') return
    expect(result.error.message).not.toContain('hunter2')
    expect(result.error.path).toBe(file.path)
  })

  it('returns valid entries and reports every rejected one by index', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    await seed(dir, {
      version: DESKTOP_HOSTS_VERSION,
      hosts: [
        local,
        { id: 'BAD', kind: 'local', label: 'x', runtimeDir: '/r' },
        { id: 'no-kind', kind: 'weird' },
        { id: 'no-label', kind: 'local', runtimeDir: '/r' },
        { id: 'no-runtime', kind: 'local', label: 'x' },
        { id: 'bad-stamp', kind: 'local', label: 'x', runtimeDir: '/r', lastUsedAt: 'yesterday' },
        { ...remote, id: 'bad-origin', origin: 'ftp://spark' },
        { ...remote, id: 'bad-cred', credential: { kind: 'nope', ref: 'x' } },
        { ...remote, id: 'bad-cred-shape', credential: 'token' },
        { ...remote, id: 'bad-tls', requireTls: 'yes' },
        { ...remote, id: 'bad-fingerprint', certificateFingerprint: '' },
        { ...remote, id: 'bad-seen', lastSeenAt: '2026-13-45T99:99:99Z' },
        { ...remote, id: 'bad-protocol', protocolVersion: 0 },
        { ...remote, id: 'bad-protocol-type', protocolVersion: 1.5 },
        null,
        'string',
        42,
      ],
      activeHostId: 'ghost',
      openHostIds: ['local', 'ghost', 7],
    })
    const result = await file.read()
    expect(result.kind).toBe('ready')
    if (result.kind !== 'ready') return
    expect(result.hosts).toEqual([local])
    expect(result.document.activeHostId).toBeNull()
    expect(result.document.openHostIds).toEqual(['local'])
    expect(result.rejected.map(entry => [entry.index, entry.reason])).toEqual([
      [1, 'id'], [2, 'kind'], [3, 'label'], [4, 'runtimeDir'], [5, 'timestamp'],
      [6, 'origin'], [7, 'credential'], [8, 'credential'], [9, 'requireTls'], [10, 'fingerprint'],
      [11, 'timestamp'], [12, 'protocolVersion'], [13, 'protocolVersion'],
      [14, 'kind'], [15, 'kind'], [16, 'kind'],
    ])
    expect(result.rejected[0]?.id).toBe('BAD')
    expect(result.rejected[14]?.id).toBeNull()
  })

  it('names the exact field clause that rejected an entry', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    const credential = { kind: 'device-token', ref: 'r' }
    const rows: unknown[] = [
      { id: 'l1', kind: 'local', label: 'y'.repeat(81), runtimeDir: '/r' },
      { id: 'l2', kind: 'local', label: 42, runtimeDir: '/r' },
      { id: 'l3', kind: 'local', label: 'x', runtimeDir: 42 },
      { id: 'r1', kind: 'remote', label: 42, origin: 'https://h', credential, requireTls: true, certificateFingerprint: null },
      { id: 'r2', kind: 'remote', label: 'y'.repeat(81), origin: 'https://h', credential, requireTls: true, certificateFingerprint: null },
      { id: 'r3', kind: 'remote', label: 'x', origin: 42, credential, requireTls: true, certificateFingerprint: null },
      { id: 'r4', kind: 'remote', label: 'x', origin: 'https://h', credential: { kind: 'device-token', ref: '' }, requireTls: true, certificateFingerprint: null },
      { id: 'r5', kind: 'remote', label: 'x', origin: 'https://h', credential: { kind: 'device-token', ref: 'z'.repeat(65) }, requireTls: true, certificateFingerprint: null },
      { id: 'r6', kind: 'remote', label: 'x', origin: 'https://h', credential, requireTls: true, certificateFingerprint: 'f'.repeat(201) },
      { id: 'r7', kind: 'remote', label: 'x', origin: 'https://h', credential, requireTls: true, certificateFingerprint: 5 },
    ]
    await seed(dir, { version: DESKTOP_HOSTS_VERSION, hosts: rows })
    const result = await file.read()
    expect(result.kind).toBe('ready')
    if (result.kind !== 'ready') return
    expect(result.hosts).toEqual([])
    expect(result.rejected.map(entry => entry.reason)).toEqual([
      'label', 'label', 'runtimeDir', 'label', 'label', 'origin', 'credential', 'credential', 'fingerprint', 'fingerprint',
    ])
  })

  it('accepts every optional field when it is well formed', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    const stamped: LocalHostEntry = { ...local, lastUsedAt: '2026-12-01T10:00:00.123Z' }
    const seen: RemoteHostEntry = {
      ...remote, lastSeenAt: '2026-12-01T10:00:00+01:00', protocolVersion: 3, certificateFingerprint: 'sha256:abc',
    }
    await seed(dir, { version: DESKTOP_HOSTS_VERSION, hosts: [stamped, seen] })
    const result = await file.read()
    expect(result.kind).toBe('ready')
    if (result.kind !== 'ready') return
    expect(result.hosts).toEqual([stamped, seen])
    expect(result.rejected).toEqual([])
  })

  it('drops duplicate ids and duplicate origins, keeping the first', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    await seed(dir, {
      version: DESKTOP_HOSTS_VERSION,
      hosts: [local, { ...local, label: 'again' }, remote, { ...remote, id: 'spark-2' }],
      activeHostId: 'local',
      openHostIds: [],
    })
    const result = await file.read()
    expect(result.kind).toBe('ready')
    if (result.kind !== 'ready') return
    expect(result.hosts.map(host => host.id)).toEqual(['local', 'spark'])
    expect(result.rejected.map(entry => entry.reason)).toEqual(['duplicate-id', 'duplicate-origin'])
  })

  it('tolerates absent activeHostId and openHostIds', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    await seed(dir, { version: DESKTOP_HOSTS_VERSION, hosts: [local] })
    expect(await file.read()).toEqual({
      kind: 'ready',
      document: { version: DESKTOP_HOSTS_VERSION, hosts: [local], activeHostId: null, openHostIds: [] },
      hosts: [local],
      rejected: [],
    })
  })
})

describe('DesktopHostsFile.save', () => {
  it('writes the document atomically and round-trips it', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    const document: DesktopHostsDocument = {
      version: DESKTOP_HOSTS_VERSION, hosts: [local, remote], activeHostId: 'spark', openHostIds: ['local', 'spark'],
    }
    await file.save(document)
    expect(vi.mocked(atomic.writeFileAtomic)).toHaveBeenCalledWith(
      file.path, `${JSON.stringify(document)}\n`, { mode: 0o600, dirMode: 0o700 },
    )
    vi.mocked(atomic.writeFileAtomic).mockImplementation(async (path, data) => {
      await (await import('node:fs/promises')).mkdir(join(dir, 'desktop'), { recursive: true })
      await writeFile(path, data, 'utf8')
    })
    await file.save(document)
    expect(await file.read()).toMatchObject({ kind: 'ready', hosts: [local, remote] })
  })

  it('refuses documents no read could produce, without writing', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    const base: DesktopHostsDocument = {
      version: DESKTOP_HOSTS_VERSION, hosts: [local, remote], activeHostId: null, openHostIds: [],
    }
    const cases: [DesktopHostsDocument, unknown][] = [
      [{ ...base, version: '2' as typeof DESKTOP_HOSTS_VERSION }, { kind: 'invalid', reason: 'structure' }],
      [{ ...base, hosts: [local, { ...local, label: 'again' }] }, { kind: 'invalid', reason: 'duplicate', field: 'id' }],
      [{ ...base, hosts: [{ ...local, label: '' }] }, { kind: 'invalid', reason: 'structure' }],
      [{ ...base, hosts: [remote, { ...remote, id: 'other' }] }, { kind: 'invalid', reason: 'duplicate', field: 'origin' }],
      [{ ...base, activeHostId: 'ghost' }, { kind: 'invalid', reason: 'structure' }],
      [{ ...base, activeHostId: 'BAD' }, { kind: 'invalid', reason: 'structure' }],
      [{ ...base, openHostIds: ['ghost'] }, { kind: 'invalid', reason: 'structure' }],
      [{ ...base, openHostIds: ['BAD'] }, { kind: 'invalid', reason: 'structure' }],
    ]
    for (const [document, problem] of cases) {
      await expect(file.save(document)).rejects.toMatchObject({ problem })
    }
    expect(vi.mocked(atomic.writeFileAtomic)).not.toHaveBeenCalled()
  })

  it('wraps a write failure in a typed error', async () => {
    const dir = await userData()
    const file = new DesktopHostsFile(dir)
    vi.mocked(atomic.writeFileAtomic).mockRejectedValueOnce(new Error('disk full'))
    const failure = file.save({ version: DESKTOP_HOSTS_VERSION, hosts: [local], activeHostId: null, openHostIds: [] })
    await expect(failure).rejects.toBeInstanceOf(DesktopHostsFileError)
    await expect(failure).rejects.toMatchObject({ problem: { kind: 'write', operation: 'save', effect: 'unknown' } })
    await expect(failure).rejects.toThrow('desktop hosts registry write failed')
  })
})
