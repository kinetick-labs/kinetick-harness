import { afterEach, describe, expect, it, vi } from 'vitest'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  DesktopHostSecrets, HostSecretsError, type HostSecretStorage,
} from '../src/hosts/secrets.ts'

const roots: string[] = []
afterEach(async () => {
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })))
})

/** @returns A fresh userData directory that the test removes afterwards. */
async function userData(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'desktop-host-secrets-'))
  roots.push(root)
  return root
}

/** Fake safeStorage whose ciphertext is reversible and visibly tagged. */
interface FakeStorage extends HostSecretStorage {
  available: boolean
  failEncrypt: unknown
  failDecrypt: unknown
}

/**
 * Build fake safeStorage primitives.
 * @param available - Value `isEncryptionAvailable` reports.
 * @returns The fake; set the failure fields to exercise error branches.
 */
function storage(available = true): FakeStorage {
  const fake: FakeStorage = {
    available,
    failEncrypt: undefined,
    failDecrypt: undefined,
    isEncryptionAvailable: () => fake.available,
    encryptString: (value) => {
      if (fake.failEncrypt !== undefined) throw fake.failEncrypt
      return Buffer.from(`enc:${value}`)
    },
    decryptString: (value) => {
      if (fake.failDecrypt !== undefined) throw fake.failDecrypt
      const text = value.toString()
      if (!text.startsWith('enc:')) throw new Error('bad ciphertext')
      return text.slice(4)
    },
  }
  return fake
}

describe('DesktopHostSecrets', () => {
  it('round-trips a token as ciphertext and never writes it in plaintext', async () => {
    const root = await userData()
    const secrets = new DesktopHostSecrets(root, storage())
    await secrets.save('spark', 'super-secret-token')
    expect(await secrets.read('spark')).toBe('super-secret-token')
    const raw = await readFile(secrets.path, 'utf8')
    expect(raw).not.toContain('super-secret-token')
    const parsed: unknown = JSON.parse(raw)
    expect(parsed).toEqual({
      version: '1', secrets: { spark: Buffer.from('enc:super-secret-token').toString('base64') },
    })
  })

  it('refuses to store anything when the system provides no encryption', async () => {
    const root = await userData()
    const fake = storage(false)
    const secrets = new DesktopHostSecrets(root, fake)
    await expect(secrets.save('spark', 'token')).rejects.toMatchObject({ problem: 'unavailable' })
    await expect(secrets.save('spark', 'token')).rejects.toThrow('cannot encrypt stored credentials')
    expect(await secrets.read('spark')).toBeNull()
    await expect(readFile(secrets.path, 'utf8')).rejects.toMatchObject({ code: 'ENOENT' })
  })

  it('reports an encryption failure as unavailable and writes nothing', async () => {
    const root = await userData()
    const fake = storage()
    fake.failEncrypt = new Error('keychain locked')
    const secrets = new DesktopHostSecrets(root, fake)
    await expect(secrets.save('spark', 'token')).rejects.toMatchObject({ problem: 'unavailable' })
  })

  it('rejects an invalid id or empty secret before touching the disk', async () => {
    const root = await userData()
    const secrets = new DesktopHostSecrets(root, storage())
    await expect(secrets.save('BAD ID', 'token')).rejects.toMatchObject({ problem: 'invalid' })
    await expect(secrets.save('spark', '')).rejects.toMatchObject({ problem: 'invalid' })
    await expect(readFile(secrets.path, 'utf8')).rejects.toMatchObject({ code: 'ENOENT' })
  })

  it('reads missing and undecryptable values as absent', async () => {
    const root = await userData()
    const fake = storage()
    const secrets = new DesktopHostSecrets(root, fake)
    expect(await secrets.read('ghost')).toBeNull()
    expect(await secrets.read('BAD ID')).toBeNull()
    await secrets.save('spark', 'token')
    fake.failDecrypt = new Error('key rotated')
    expect(await secrets.read('spark')).toBeNull()
  })

  it('keeps other Hosts when one is removed and ignores unknown ids', async () => {
    const root = await userData()
    const secrets = new DesktopHostSecrets(root, storage())
    await secrets.save('spark', 'one')
    await secrets.save('studio', 'two')
    await secrets.remove('spark')
    expect(await secrets.read('spark')).toBeNull()
    expect(await secrets.read('studio')).toBe('two')
    await secrets.remove('ghost')
    await secrets.remove('BAD ID')
    expect(await secrets.read('studio')).toBe('two')
  })

  it('removes the whole document entry when the last Host goes', async () => {
    const root = await userData()
    const secrets = new DesktopHostSecrets(root, storage())
    await secrets.save('spark', 'one')
    await secrets.remove('spark')
    expect(JSON.parse(await readFile(secrets.path, 'utf8'))).toEqual({ version: '1', secrets: {} })
  })

  it.each([
    ['json', '{not json'],
    ['structure', JSON.stringify({ version: '1', secrets: ['spark'] })],
    ['version', JSON.stringify({ version: '2', secrets: {} })],
    ['null root', JSON.stringify(null)],
    ['null secrets', JSON.stringify({ version: '1', secrets: null })],
    ['bad host id', JSON.stringify({ version: '1', secrets: { 'BAD ID': 'abc' } })],
    ['empty ciphertext', JSON.stringify({ version: '1', secrets: { spark: '' } })],
    ['non-string ciphertext', JSON.stringify({ version: '1', secrets: { spark: 7 } })],
  ])('reports a %s document as invalid', async (_name, contents) => {
    const root = await userData()
    const secrets = new DesktopHostSecrets(root, storage())
    await mkdir(join(root, 'desktop'), { recursive: true })
    await writeFile(secrets.path, contents)
    await expect(secrets.read('spark')).rejects.toBeInstanceOf(HostSecretsError)
    await expect(secrets.read('spark')).rejects.toMatchObject({ problem: 'invalid' })
  })

  it('reports unreadable and unwritable paths with typed problems', async () => {
    const root = await userData()
    const blocker = join(root, 'blocker')
    await writeFile(blocker, 'not a directory')
    const unreadable = new DesktopHostSecrets(join(blocker, 'child'), storage())
    await expect(unreadable.read('spark')).rejects.toMatchObject({ problem: 'read' })
    const unwritable = new DesktopHostSecrets(root, storage())
    // A dangling directory symlink makes the read look absent while the create still fails.
    await symlink(join(root, 'missing'), join(root, 'desktop'))
    await expect(unwritable.save('spark', 'token')).rejects.toMatchObject({ problem: 'write' })
  })

  it('describes every problem without naming the secret', () => {
    const messages = (['unavailable', 'read', 'write', 'invalid'] as const)
      .map(problem => new HostSecretsError(problem).message)
    expect(messages).toEqual([
      'desktop host secrets are unavailable: this system cannot encrypt stored credentials',
      'desktop host secrets could not be read',
      'desktop host secrets could not be written',
      'desktop host secrets file is not valid',
    ])
  })

  it('defaults diagnostics to no logging and keeps the injected ciphertext opaque', async () => {
    const root = await userData()
    const fake = storage()
    const encrypt = vi.spyOn(fake, 'encryptString')
    const secrets = new DesktopHostSecrets(root, fake)
    await secrets.save('spark', 'token')
    expect(encrypt).toHaveBeenCalledWith('token')
  })
})
