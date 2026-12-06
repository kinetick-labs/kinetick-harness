import { createSnapshotStore, type SnapshotStore } from '@kinetick-labs/kh-client-store'

/** Remember the dismissed creation notice across sessions in this browser.
 * @returns a plugin-owned preference; unavailable storage only disables persistence.
 */
export function createCreationInfoStore(): SnapshotStore<boolean> {
  return createSnapshotStore(false, { persist: { name: 'kh.creation-recommendations.info-dismissed' } })
}
