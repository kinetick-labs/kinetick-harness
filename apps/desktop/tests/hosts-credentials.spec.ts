import { describe, expect, it, vi } from 'vitest'
import { authenticateHost, MissingHostCredentialError, resolveHostCredential } from '../src/hosts/credentials.ts'
import type { DesktopHostAttachTarget } from '../src/hosts/desktop-hosts.ts'
import type { HostSecrets } from '../src/hosts/secrets.ts'

/** Token store whose reads a test controls. */
function secrets(secret: string | null): HostSecrets & { read: ReturnType<typeof vi.fn> } {
  return {
    save: async () => {},
    read: vi.fn(async () => secret),
    remove: async () => {},
  }
}

const local: DesktopHostAttachTarget = {
  hostId: 'local',
  origin: 'http://127.0.0.1:4100',
  credential: null,
}

const remote: DesktopHostAttachTarget = {
  hostId: 'spark',
  origin: 'https://spark.lab.ts.net',
  credential: { kind: 'device-token', ref: 'spark' },
}

describe('resolveHostCredential', () => {
  it('leaves the spawned Host on its existing token-free exchange', async () => {
    const store = secrets('unused')
    expect(await resolveHostCredential(local, store)).toBeUndefined()
    expect(store.read).not.toHaveBeenCalled()
  })

  it('returns the stored token for a remote Host', async () => {
    const store = secrets('remote-token')
    expect(await resolveHostCredential(remote, store)).toBe('remote-token')
    expect(store.read).toHaveBeenCalledWith('spark')
  })

  it('names the Host, not the secret, when a declared credential is missing', async () => {
    const store = secrets(null)
    const error = await resolveHostCredential(remote, store).catch((reason: unknown) => reason)
    expect(error).toBeInstanceOf(MissingHostCredentialError)
    expect(error).toMatchObject({ hostId: 'spark' })
    expect((error as MissingHostCredentialError).message).toBe(
      'desktop host spark declares a credential that is not stored',
    )
    expect((error as MissingHostCredentialError).message).not.toContain('remote-token')
  })
})

describe('authenticateHost', () => {
  it('exchanges a stored launch token for a remote Host', async () => {
    const store = secrets('remote-token')
    const exchange = vi.fn(async () => 'kh-auth-cookie')
    const verifyCookie = vi.fn(async () => {})
    expect(await authenticateHost(remote, store, exchange, verifyCookie)).toBe('kh-auth-cookie')
    expect(exchange).toHaveBeenCalledWith('https://spark.lab.ts.net', 'remote-token')
    expect(verifyCookie).not.toHaveBeenCalled()
  })

  it('verifies and reuses a stored browser cookie without exchanging a token', async () => {
    const store = secrets('kh-auth-cookie')
    const exchange = vi.fn(async () => 'unexpected')
    const verifyCookie = vi.fn(async () => {})
    const cookieTarget: DesktopHostAttachTarget = {
      ...remote,
      credential: { kind: 'remote-cookie', ref: 'spark' },
    }
    expect(await authenticateHost(cookieTarget, store, exchange, verifyCookie)).toBe('kh-auth-cookie')
    expect(verifyCookie).toHaveBeenCalledWith('https://spark.lab.ts.net', 'kh-auth-cookie')
    expect(exchange).not.toHaveBeenCalled()
  })

  it('leaves the spawned Host on its token-free exchange', async () => {
    const store = secrets('unused')
    const exchange = vi.fn(async () => 'local-cookie')
    const verifyCookie = vi.fn(async () => {})
    expect(await authenticateHost(local, store, exchange, verifyCookie)).toBe('local-cookie')
    expect(exchange).toHaveBeenCalledWith('http://127.0.0.1:4100', undefined)
    expect(verifyCookie).not.toHaveBeenCalled()
  })

  it('names the Host when its cookie credential is missing', async () => {
    const store = secrets(null)
    const exchange = vi.fn(async () => 'unexpected')
    const verifyCookie = vi.fn(async () => {})
    const cookieTarget: DesktopHostAttachTarget = {
      ...remote,
      credential: { kind: 'remote-cookie', ref: 'spark' },
    }
    await expect(authenticateHost(cookieTarget, store, exchange, verifyCookie))
      .rejects.toMatchObject({ hostId: 'spark' })
    expect(verifyCookie).not.toHaveBeenCalled()
  })

  it('refuses a stored cookie the Host no longer accepts', async () => {
    const store = secrets('expired-cookie')
    const exchange = vi.fn(async () => 'unexpected')
    const verifyCookie = vi.fn(async () => { throw new Error('Desktop Host authentication failed') })
    const cookieTarget: DesktopHostAttachTarget = {
      ...remote,
      credential: { kind: 'remote-cookie', ref: 'spark' },
    }
    await expect(authenticateHost(cookieTarget, store, exchange, verifyCookie))
      .rejects.toThrow('Desktop Host authentication failed')
    expect(exchange).not.toHaveBeenCalled()
  })
})
