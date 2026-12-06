import { describe, expect, it, vi } from 'vitest'
import { MissingHostCredentialError, resolveHostCredential } from '../src/hosts/credentials.ts'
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
