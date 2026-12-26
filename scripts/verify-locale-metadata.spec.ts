/** Package locale metadata verification through the same checker used by CI. */
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { localeMetadataProblems } from './verify-locale-metadata.ts'

const roots: string[] = []
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })

function fixture(overrides: Record<string, unknown> = {}): string {
  const root = mkdtempSync(join(tmpdir(), 'kh-locale-meta-'))
  roots.push(root)
  const directory = join(root, 'packages/demo/plugin/locale')
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'en.json'), JSON.stringify({ meta: { title: 'Name {name}', description: 'English description.', ...overrides } }))
  return root
}

it('accepts complete English metadata', () => {
  expect(localeMetadataProblems(fixture())).toEqual([])
})

it.each(['zh', 'ja'])('rejects unsupported %s locale resources', (language) => {
  const root = fixture()
  writeFileSync(join(root, `packages/demo/plugin/locale/${language}.json`), JSON.stringify({ meta: { title: 'Name {name}', description: 'Traduction.' } }))
  expect(localeMetadataProblems(root).join('\n')).toContain(`${language}.json: unsupported locale`)
})

it.each(['es', 'fr', 'de', 'ru', 'pt'])('accepts retained %s locale resources', (language) => {
  const root = fixture()
  writeFileSync(join(root, `packages/demo/plugin/locale/${language}.json`), JSON.stringify({ meta: { title: 'Name {name}', description: 'Traduction.' } }))
  expect(localeMetadataProblems(root)).toEqual([])
})

it.each([
  [{ title: '' }, 'expected non-empty text'],
  [{ description: '' }, 'expected non-empty text'],
])('rejects incomplete English metadata', (overrides, diagnostic) => {
  expect(localeMetadataProblems(fixture(overrides)).join('\n')).toContain(diagnostic)
})

it('checks referenced detail documents', () => {
  const root = fixture({ detail: 'docs/DETAIL.md' })
  const directory = join(root, 'packages/demo/plugin/locale')
  expect(localeMetadataProblems(root).join('\n')).toContain('missing detail resource')
  mkdirSync(join(directory, '../docs'))
  writeFileSync(join(directory, '../docs/DETAIL.md'), '# Detail\n')
  expect(localeMetadataProblems(root)).toEqual([])
})

it.each(['../../other/README.md', 'docs\\DETAIL.md', 'docs/DETAIL.txt', '/README.md'])('rejects runtime-invalid detail path %s', (detail) => {
  expect(localeMetadataProblems(fixture({ detail })).join('\n')).toMatch(/must (?:be a relative path|name a Markdown file)/u)
})

it.each(['\u200b', '\ufeff', String.raw`\u200b`, String.raw`\ufeff`])('rejects invisible characters in JSON resources', (character) => {
  const root = fixture()
  const file = join(root, 'packages/demo/plugin/locale/en.json')
  writeFileSync(file, readFileSync(file, 'utf8').replace('English description.', `English${character} description.`))
  expect(localeMetadataProblems(root).join('\n')).toContain('invisible locale character')
})

it('requires sentence punctuation for English descriptions', () => {
  const root = fixture()
  const file = join(root, 'packages/demo/plugin/locale/en.json')
  writeFileSync(file, JSON.stringify({ meta: { title: 'Name {name}', description: 'Description' } }))
  expect(localeMetadataProblems(root).join('\n')).toContain('sentence punctuation')
})

it('rejects an empty discovery', () => {
  const root = mkdtempSync(join(tmpdir(), 'kh-locale-empty-'))
  roots.push(root)
  expect(localeMetadataProblems(root)).toEqual(['no package locale metadata found'])
})

it('checks nested subpath locale resources', () => {
  const root = fixture()
  const directory = join(root, 'packages/demo/plugin/locale/tools')
  mkdirSync(directory)
  writeFileSync(join(directory, 'en.json'), JSON.stringify({ meta: { title: 'Tools' } }))
  expect(localeMetadataProblems(root)).toEqual([])
  writeFileSync(join(directory, 'de.json'), JSON.stringify({ meta: { title: 'Werkzeuge' } }))
  expect(localeMetadataProblems(root)).toEqual([])
  writeFileSync(join(directory, 'zh.json'), JSON.stringify({ meta: { title: 'Werkzeuge' } }))
  expect(localeMetadataProblems(root).join('\n')).toContain('zh.json: unsupported locale')
})

it('does not mistake package.json in the locale service package for a translation', () => {
  const root = fixture()
  const directory = join(root, 'packages/client/locale')
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'package.json'), '{"name":"locale"}')
  mkdirSync(join(directory, 'src'))
  writeFileSync(join(directory, 'src/index.ts'), 'export {}')
  expect(localeMetadataProblems(root)).toEqual([])
})
