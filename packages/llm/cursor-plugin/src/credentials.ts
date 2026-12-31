import type { Context } from '@deepseek-ai/cordis'
import { readStoredCredential } from './credentials-file.ts'

interface CredentialReader {
  resolve?(name: string): unknown
  get?(name: string): unknown
}

/**
 * Resolve the Cursor API key from the credential service, the stored file, then the environment.
 * @param ctx - plugin context, when the credential service may be mounted.
 * @param apiKeyEnv - credential reference.
 * @returns the key, or undefined when none is configured.
 */
export async function resolveApiKey(ctx: Context | undefined, apiKeyEnv: string): Promise<string | undefined> {
  const credentials = (ctx?.reflect.get('credentials', false) ?? (ctx as { credentials?: CredentialReader } | undefined)?.credentials) as CredentialReader | undefined
  if (credentials) {
    const resolved = credentials.resolve
      ? await credentials.resolve(apiKeyEnv)
      : credentials.get
        ? await credentials.get(apiKeyEnv)
        : undefined
    const value = credentialValue(resolved)
    if (value) return value
  }

  const stored = readStoredCredential(apiKeyEnv)
  if (stored) return stored

  const fromEnv = process.env[apiKeyEnv]?.trim()
  return fromEnv || undefined
}

/**
 * Require a resolved Cursor API key.
 * @param apiKey - resolved key, if any.
 * @param apiKeyEnv - credential reference named in the missing-key error.
 * @returns the key.
 */
export function requireApiKey(apiKey: string | undefined, apiKeyEnv: string): string {
  if (apiKey) return apiKey
  throw new Error(
    `Missing Cursor API key. Set ${apiKeyEnv} in Settings → Models, with kh-cursor-plugin key set, or in the environment.`,
  )
}

function credentialValue(resolved: unknown): string | undefined {
  if (typeof resolved === 'string') return resolved.trim() || undefined
  if (resolved && typeof resolved === 'object' && 'value' in resolved) {
    const value = (resolved as { value?: unknown }).value
    return typeof value === 'string' ? value.trim() || undefined : undefined
  }
  return undefined
}
