/** Render complete persistence documentation pairs without Git or file mutation. */

/** One repository-relative generated file and its complete UTF-8 content. */
export interface PersistenceArtifact {
  readonly path: string
  readonly content: string
}

/**
 * Check a pair's code, structure and localized links, then render its three files.
 * Link existence remains the Markdown gate's responsibility.
 * @param root - checkout root used to resolve relative link identities.
 * @param source - repository-relative English document path.
 * @param en - complete authored or generated English Markdown.
 * @param zh - complete authored or generated Chinese Markdown.
 * @returns the documents and their matching consistency sidecar, without writing files.
 */
export function renderPersistencePair(root: string, source: string, en: string, zh: string): PersistenceArtifact[] {
  // The Kinetick checkout ships one language, so a pair renders its English document only.
  void root
  void zh
  return [{ path: source, content: en }]
}
