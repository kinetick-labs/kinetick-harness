/**
 * Encrypted-at-rest storage for remote Host tokens. The registry keeps only a credential
 * reference; the secret itself lives in `<userData>/desktop/host-secrets.json` as safeStorage
 * ciphertext, keyed by the persisted Host id. A system without an encryption backend refuses
 * the write instead of falling back to plaintext.
 */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { writeFileAtomic } from '@kinetick-labs/kh-atomic-write'
import { isHostId } from './registry.ts'

/** Version written and accepted by the secret document. */
export const HOST_SECRETS_VERSION = '1' as const

/**
 * The subset of Electron `safeStorage` this module needs. Injecting it keeps the store testable
 * without Electron and makes the "no encryption backend" branch explicit.
 */
export interface HostSecretStorage {
  /** Whether the operating system can encrypt a value right now. */
  isEncryptionAvailable(): boolean
  /** @param plainText - Secret to protect. @returns Opaque ciphertext. */
  encryptString(plainText: string): Buffer
  /** @param encrypted - Ciphertext produced by {@link HostSecretStorage.encryptString}. @returns The original secret. */
  decryptString(encrypted: Buffer): string
}

/** Narrow operations the Host runtime needs; a test fake implements only these. */
export interface HostSecrets {
  /**
   * @param hostId - Persisted registry id the secret belongs to.
   * @param secret - Token to encrypt at rest; never logged.
   * @returns Completion once the encrypted document is on disk.
   */
  save(hostId: string, secret: string): Promise<void>
  /**
   * @param hostId - Persisted registry id to look up.
   * @returns The decrypted secret, or null when absent or undecryptable.
   */
  read(hostId: string): Promise<string | null>
  /**
   * @param hostId - Persisted registry id whose secret should be forgotten.
   * @returns Completion once the document no longer names the Host.
   */
  remove(hostId: string): Promise<void>
}

/** Why a secret could not be stored or read. Never carries the secret itself. */
export type HostSecretsProblem = 'unavailable' | 'read' | 'write' | 'invalid'

/** Message for a {@link HostSecretsError}; deliberately mentions no secret material. */
function describeHostSecretsProblem(problem: HostSecretsProblem): string {
  switch (problem) {
    case 'unavailable': return 'desktop host secrets are unavailable: this system cannot encrypt stored credentials'
    case 'read': return 'desktop host secrets could not be read'
    case 'write': return 'desktop host secrets could not be written'
    case 'invalid': return 'desktop host secrets file is not valid'
  }
}

/** The secret-store failure callers translate into actionable, secret-free copy. */
export class HostSecretsError extends Error {
  /**
   * @param problem - Structured cause; never the secret.
   * @param options - Standard `Error` options such as `cause`.
   */
  constructor(readonly problem: HostSecretsProblem, options?: ErrorOptions) {
    super(describeHostSecretsProblem(problem), options)
    this.name = 'HostSecretsError'
  }
}

/** The encrypted document on disk; values are base64 safeStorage ciphertext. */
interface HostSecretsDocument {
  readonly version: typeof HOST_SECRETS_VERSION
  readonly secrets: Readonly<Record<string, string>>
}

/** Whether `value` is a document this module wrote. */
function isHostSecretsDocument(value: unknown): value is HostSecretsDocument {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  if (record['version'] !== HOST_SECRETS_VERSION) return false
  const secrets = record['secrets']
  if (typeof secrets !== 'object' || secrets === null || Array.isArray(secrets)) return false
  return Object.entries(secrets).every(([hostId, ciphertext]) =>
    isHostId(hostId) && typeof ciphertext === 'string' && ciphertext.length > 0)
}

/** `safeStorage`-backed store under `<userData>/desktop/host-secrets.json`. */
export class DesktopHostSecrets implements HostSecrets {
  /** Absolute path of the encrypted document. */
  readonly path: string

  /**
   * @param userData - Electron-owned userData directory, never a Renderer-supplied path.
   * @param storage - Electron `safeStorage` or a fake with the same three operations.
   */
  constructor(userData: string, private readonly storage: HostSecretStorage) {
    this.path = join(userData, 'desktop', 'host-secrets.json')
  }

  /**
   * Encrypt and persist one Host token.
   * @param hostId - Persisted registry id the secret belongs to.
   * @param secret - Token to protect; rejected when empty so an empty value is never stored.
   * @returns Completion once the encrypted document is atomically replaced.
   * @throws HostSecretsError when encryption is unavailable or either step fails.
   */
  async save(hostId: string, secret: string): Promise<void> {
    if (!isHostId(hostId)) throw new HostSecretsError('invalid')
    if (secret.length === 0) throw new HostSecretsError('invalid')
    if (!this.storage.isEncryptionAvailable()) throw new HostSecretsError('unavailable')
    let ciphertext: string
    try {
      ciphertext = this.storage.encryptString(secret).toString('base64')
    } catch (error) {
      // Encryption failing is a storage failure, not a reason to persist anything readable.
      throw new HostSecretsError('unavailable', { cause: error })
    }
    const document = await this.readDocument()
    await this.writeDocument({
      version: HOST_SECRETS_VERSION,
      secrets: { ...document?.secrets, [hostId]: ciphertext },
    })
  }

  /**
   * Decrypt the token stored for a Host.
   * @param hostId - Persisted registry id to look up.
   * @returns The token, or null when no entry exists, the system cannot decrypt, or the
   *   ciphertext is unusable; a missing secret is a sign-in failure, not a crash.
   * @throws HostSecretsError when the document exists but cannot be read as one.
   */
  async read(hostId: string): Promise<string | null> {
    if (!isHostId(hostId) || !this.storage.isEncryptionAvailable()) return null
    const document = await this.readDocument()
    const ciphertext = document?.secrets[hostId]
    if (ciphertext === undefined) return null
    try {
      return this.storage.decryptString(Buffer.from(ciphertext, 'base64'))
    } catch {
      // A rotated keychain or hand-edited file leaves an unusable value; surface it as absent.
      return null
    }
  }

  /**
   * Forget a Host's encrypted token.
   * @param hostId - Persisted registry id whose secret should be removed.
   * @returns Completion; a Host with no stored secret is a no-op.
   * @throws HostSecretsError when the document cannot be read or rewritten.
   */
  async remove(hostId: string): Promise<void> {
    if (!isHostId(hostId)) return
    const document = await this.readDocument()
    if (document === undefined || document.secrets[hostId] === undefined) return
    const secrets = Object.fromEntries(
      Object.entries(document.secrets).filter(([candidate]) => candidate !== hostId),
    )
    await this.writeDocument({ version: HOST_SECRETS_VERSION, secrets })
  }

  /** @returns The document, or undefined when the file has not been created yet. */
  private async readDocument(): Promise<HostSecretsDocument | undefined> {
    let raw: string
    try {
      raw = await readFile(this.path, 'utf8')
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined
      throw new HostSecretsError('read', { cause: error })
    }
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch (error) {
      throw new HostSecretsError('invalid', { cause: error })
    }
    if (!isHostSecretsDocument(parsed)) throw new HostSecretsError('invalid')
    return parsed
  }

  /** Atomically replace the document with owner-only permissions. */
  private async writeDocument(document: HostSecretsDocument): Promise<void> {
    try {
      await writeFileAtomic(this.path, `${JSON.stringify(document)}\n`, { mode: 0o600, dirMode: 0o700 })
    } catch (error) {
      throw new HostSecretsError('write', { cause: error })
    }
  }
}
