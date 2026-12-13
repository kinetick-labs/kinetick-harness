/** Kinetick Files API identifiers. @module kh-llm-deepseek/file-id */

import type { Branded } from '@kinetick-labs/kh-brand'

/** Opaque identifier returned by the Kinetick Files API. */
export type KinetickFileId = Branded<'KinetickFileId'>

/**
 * Brand a provider-returned file identifier after wire validation.
 * @param id - non-empty Files API identifier.
 * @returns the same string with its provider identity attached at type level.
 */
export function KinetickFileId(id: string): KinetickFileId {
  return id as KinetickFileId
}

/** Non-secret digest identifying one endpoint and API-key file namespace. */
export type KinetickFileScope = Branded<'KinetickFileScope'>

/**
 * Brand a locally derived namespace digest.
 * @param scope - SHA-256 digest of endpoint and API key.
 * @returns the same string with namespace identity attached at type level.
 */
export function KinetickFileScope(scope: string): KinetickFileScope {
  return scope as KinetickFileScope
}
