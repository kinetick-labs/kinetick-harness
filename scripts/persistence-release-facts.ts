/** Render bounded release facts from validated offline records while preserving authored prose. */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { PersistenceArtifact } from './persistence-artifacts.ts'
import type { PersistenceReleaseEntry, PersistenceReleases } from './persistence-releases.ts'
import { canonicalizeSchema, schemaDigest } from './persistence-schema-model.ts'

type Language = 'en' | 'zh'

function count(value: number, noun: string): string {
  return `${value} ${noun}${value === 1 ? '' : 's'}`
}

function replaceFacts(source: string, name: string, content: string, path: string): string {
  const start = `<!-- persistence-release-${name}:start -->`
  const end = `<!-- persistence-release-${name}:end -->`
  const opening = source.indexOf(start)
  const closing = source.indexOf(end)
  if (opening < 0 || closing < opening || source.indexOf(start, opening + start.length) >= 0
    || source.indexOf(end, closing + end.length) >= 0) throw new Error(`${path}: expected one ${name} factual block`)
  return source.slice(0, opening + start.length) + content + source.slice(closing)
}

function structuralChanges(entry: PersistenceReleaseEntry, language: Language): string {
  if (entry.record.previous === null) {
    return language === 'en'
      ? 'This entry establishes the historical comparison starting point. Its declaration lists every extracted root; it makes no compatibility judgment about earlier versions.'
      : 'This record establishes History comparison starting point. Machine Declaration column lists all extracted root Types, without compatibility judgment for earlier Versions.'
  }
  if (entry.differences.length === 0) {
    return language === 'en'
      ? 'Normalized root types and their transitive digests are unchanged from the preceding tag.'
      : 'The normalized root Type and its transitive reference digest are the same as the previous Mon tag.'
  }
  const summary = language === 'en'
    ? `Detected ${count(entry.record.changes.length, 'changed root')} and ${count(entry.differences.length, 'structural difference')}. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.`
    : `Detected ${entry.record.changes.length} root Type changes, ${entry.differences.length} structural differences. The review requirements in the table below are calculated based on current Rules, only for comparison; it does not indicate that old Versions complied with these Rules, nor does it prove migration or RunHour compatibility.`
  const heading = language === 'en' ? '| Path | Change | Review requirement |' : '| Path | change | review requirements |'
  const rows = entry.differences.map((change) => {
    const path = change.path.replaceAll('`', '\\`').replaceAll('|', '\\|')
    return `| \`${path}\` | \`${change.kind}\` | \`${change.requiresCompatibilityReview ? 'review-required' : 'not-required'}\` |`
  })
  return [summary, '', heading, '|---|---|---|', ...rows].join('\n')
}

/** Compute paired factual updates without writing or changing machine declarations.
 * @param root - checkout containing existing documents with bounded factual markers.
 * @param archive - fully validated release records and reconstructed roots.
 * @returns complete bilingual documents and sidecars, validated together before any caller writes.
 */
export function persistenceReleaseFactArtifacts(root: string, archive: PersistenceReleases): PersistenceArtifact[] {
  const directory = 'docs/persistence-changes/releases'
  const rootTypes = new Map<string, readonly string[]>()
  const typeCounts = archive.entries.map((entry) => {
    const types = new Set<string>()
    for (const root of entry.roots.values()) {
      let digests = rootTypes.get(root.digest)
      if (digests === undefined) {
        digests = root.schema.nodes.map((_, index) => schemaDigest(canonicalizeSchema(root.schema.nodes, index)))
        rootTypes.set(root.digest, digests)
      }
      for (const digest of digests) types.add(digest)
    }
    return types.size
  })
  const read = (name: string): string => readFileSync(join(root, directory, name), 'utf8')
  const index = (): string => {
    const heading = '| Tag | Source date (UTC) | Session version | Roots / types | Changed roots |'
    const rows = archive.entries.map((entry, position) => {
      const tag = entry.release.tag
      const date = new Date(entry.release.sourceDate).toISOString().slice(0, 10)
      return `| [${tag}](${tag}.md) | ${date} | ${entry.release.sessionFormatVersion} | ${entry.roots.size} / ${typeCounts[position]} | ${entry.record.changes.length} |`
    })
    return '\n\n' + [heading, '|---|---|---|---|---|', ...rows].join('\n') + '\n\n'
  }
  // The Kinetick checkout ships one language, so the archive keeps English documents only.
  const artifacts: PersistenceArtifact[] = [{
    path: `${directory}/README.md`,
    content: replaceFacts(read('README.md'), 'index', index(), 'README.md'),
  }]
  for (const [position, entry] of archive.entries.entries()) {
    const path = `${entry.release.tag}.md`
    const inventory = `${count(entry.roots.size, 'root')} / ${count(typeCounts[position] as number, 'type')}`
    artifacts.push({
      path: `${directory}/${path}`,
      content: replaceFacts(replaceFacts(read(path), 'inventory', inventory, path),
        'changes', '\n\n' + structuralChanges(entry, 'en') + '\n\n', path),
    })
  }
  return artifacts
}
