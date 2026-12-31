import { chmodSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { credentialsPath } from './home.ts'

const REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/
const KEY_PATTERN = /^[\x21-\x7E]+$/

/**
 * Accept a credential reference that can be stored as an environment-variable name.
 * @param name - reference to validate.
 * @returns the trimmed reference.
 */
export function assertCredentialRef(name: string): string {
  const ref = name.trim()
  if (!REF_PATTERN.test(ref)) {
    throw new Error(`Credential reference "${name}" must be a POSIX environment-variable name.`)
  }
  return ref
}

/**
 * Accept a non-empty API key of printable ASCII.
 * @param value - key to validate.
 * @returns the trimmed key.
 */
export function assertApiKey(value: string): string {
  const key = value.trim()
  if (!key) throw new Error('Enter an API key.')
  if (!KEY_PATTERN.test(key)) {
    throw new Error('An API key holds only printable ASCII characters (no spaces).')
  }
  return key
}

/**
 * Read one stored credential.
 * @param ref - credential reference.
 * @param path - credentials file. Defaults to the plugin credentials path.
 * @returns the stored value, or undefined when it is absent.
 */
export function readStoredCredential(ref: string, path = credentialsPath()): string | undefined {
  const document = readCredentials(path)
  const value = document.refs.get(assertCredentialRef(ref))?.trim()
  return value || undefined
}

/**
 * Store one credential.
 * @param ref - credential reference.
 * @param value - API key to store.
 * @param path - credentials file. Defaults to the plugin credentials path.
 */
export function writeStoredCredential(ref: string, value: string, path = credentialsPath()): void {
  const document = readCredentials(path)
  document.refs.set(assertCredentialRef(ref), assertApiKey(value))
  writeCredentials(path, document)
}

/**
 * Remove one stored credential.
 * @param ref - credential reference.
 * @param path - credentials file. Defaults to the plugin credentials path.
 */
export function clearStoredCredential(ref: string, path = credentialsPath()): void {
  const document = readCredentials(path)
  document.refs.delete(assertCredentialRef(ref))
  writeCredentials(path, document)
}

/**
 * Report whether a credential is stored or present in the environment.
 * @param ref - credential reference.
 * @param env - environment to read. Defaults to `process.env`.
 * @param path - credentials file. Defaults to the plugin credentials path.
 * @returns whether the credential is configured, and where it was found.
 */
export function credentialConfigured(ref: string, env: NodeJS.ProcessEnv = process.env, path = credentialsPath()): {
  configured: boolean
  source?: 'file' | 'env'
} {
  if (readStoredCredential(ref, path)) return { configured: true, source: 'file' }
  if (env[ref]?.trim()) return { configured: true, source: 'env' }
  return { configured: false }
}

interface CredentialDocument {
  refs: Map<string, string>
  recordsBlock: string
}

function readCredentials(path: string): CredentialDocument {
  let raw = ''
  try {
    raw = readFileSync(path, 'utf8')
  } catch {
    return { refs: new Map(), recordsBlock: '' }
  }

  const refs = new Map<string, string>()
  const lines = raw.split(/\r?\n/)
  let inRefs = false
  let recordsAt = -1
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index] ?? ''
    if (/^records:\s*$/.test(line)) {
      recordsAt = index
      inRefs = false
      continue
    }
    if (/^refs:\s*$/.test(line)) {
      inRefs = true
      continue
    }
    if (!inRefs) continue
    if (/^\S/.test(line)) {
      inRefs = false
      continue
    }
    const match = line.match(/^\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/)
    if (!match) continue
    const key = match[1]
    if (key === undefined) continue
    refs.set(key, unquote(match[2] ?? ''))
  }

  return {
    refs,
    recordsBlock: recordsAt >= 0 ? lines.slice(recordsAt).join('\n').replace(/\n*$/, '\n') : '',
  }
}

function writeCredentials(path: string, document: CredentialDocument): void {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  const lines = ['version: 1', '', 'refs:']
  for (const [ref, value] of document.refs) {
    lines.push(`  ${ref}: ${JSON.stringify(value)}`)
  }
  if (document.recordsBlock.trim()) {
    lines.push('', document.recordsBlock.replace(/\n*$/, ''))
  }
  writeFileSync(path, `${lines.join('\n')}\n`, { mode: 0o600 })
  chmodSync(path, 0o600)
}

function unquote(value: string): string {
  const trimmed = value.trim()
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    try {
      return JSON.parse(trimmed.startsWith("'") ? `"${trimmed.slice(1, -1)}"` : trimmed) as string
    } catch {
      return trimmed.slice(1, -1)
    }
  }
  return trimmed
}
