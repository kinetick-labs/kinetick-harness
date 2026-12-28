/** English fallback, metadata and narrow settings through the assembled Web profile. */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser } from 'playwright'
import { expect, it, onTestFailed, onTestFinished } from 'vitest'
import { acknowledgeReloadConnectionLoss, captureStableAria, compareOrRefreshGolden, launchWebScaffold, watchConsole, webSnapshotMode, type WebScaffold } from './scaffold.ts'
import { openSettings, saveFailureShot } from './support.ts'

const { version: autoReviewVersion } = JSON.parse(await readFile(
  new URL('../../../packages/experimental/auto-review/package.json', import.meta.url), 'utf8',
)) as { version: string }

const languages = [
  ['es', 'es-MX'],
  ['fr', 'fr-CA'],
  ['de', 'de-DE'],
  ['ru', 'ru-RU'],
  ['pt', 'pt-BR'],
  ['ja', 'ja-JP'],
] as const

it.each(languages)('falls back to English for the %s browser locale and persists an explicit choice', async (id, tag) => {
  const resources: { scaffold?: WebScaffold; browser?: Browser } = {}
  onTestFinished(async () => {
    try { await resources.browser?.close() } finally { await resources.scaffold?.close() }
  })
  const scaffold = await launchWebScaffold()
  resources.scaffold = scaffold
  const browser = await chromium.launch()
  resources.browser = browser
  const page = await browser.newPage({ locale: tag, viewport: { width: 1440, height: 960 } })
  const tripwire = watchConsole(page)
  onTestFailed(() => saveFailureShot(page, `additional-locale-${id}`))
  await page.goto(scaffold.authenticatedUrl)
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe('en')
  await page.getByRole('button', { name: 'Plugins', exact: true }).click()
  const panel = page.locator('[data-plugin-panel]')
  const metadata = JSON.parse(await readFile(new URL('../../../packages/experimental/auto-review/locale/en.json', import.meta.url), 'utf8')) as { meta: { title: string; description: string } }
  await panel.getByRole('button', { name: metadata.meta.title, exact: true }).click()
  const detail = page.locator('[data-plugin-detail="@kinetick-labs/kh-experimental-auto-review"]')
  await detail.getByText(metadata.meta.description, { exact: true }).first().waitFor()
  await compareOrRefreshGolden(fileURLToPath(new URL('./expected/additional-locales/en.expected.md', import.meta.url)),
    await captureStableAria(page, '[data-plugin-detail="@kinetick-labs/kh-experimental-auto-review"]', scaffold.workspaceCwd, {
      replacements: [[autoReviewVersion, '{{version}}']],
    }),
    webSnapshotMode())
  await openSettings(page, 'en')
  const dialog = page.getByRole('dialog', { name: 'Settings', exact: true })
  const language = dialog.getByRole('button', { name: 'English', exact: true })
  await language.waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => dialog.evaluate((element) => {
    const content = element.lastElementChild!
    return { panel: element.scrollWidth <= element.clientWidth + 1, content: content.scrollWidth <= content.clientWidth + 1 }
  })).toEqual({ panel: true, content: true })
  await language.click()
  expect(await page.getByRole('menuitem').allTextContents()).toEqual(['English'])
  await page.getByRole('menuitem', { name: 'English', exact: true }).click()
  await expect.poll(() => readFile(join(scaffold.harnessHome, 'profiles', 'scaffold', 'cordis.patch.yml'), 'utf8')).toContain('preference: en')
  const warningsBeforeReload = tripwire.warnings.length
  await page.reload()
  acknowledgeReloadConnectionLoss(tripwire, warningsBeforeReload)
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe('en')
  expect(tripwire.warnings).toEqual([])
  expect(tripwire.pageErrors).toEqual([])
})

const forgePreviews = [
  ['de', 'de-DE'],
  ['es', 'es-MX'],
  ['fr', 'fr-CA'],
  ['ja', 'ja-JP'],
  ['pt', 'pt-BR'],
  ['ru', 'ru-RU'],
] as const

const forgePreviewAlt = 'A conversation linked to a GitHub pull request, with checks, reviews, code diffs, and an isolated worktree'

it.each(forgePreviews)('reads the Forge preview with English fallback in %s before activation', async (id, tag) => {
  const resources: { scaffold?: WebScaffold; browser?: Browser } = {}
  onTestFinished(async () => {
    try { await resources.browser?.close() } finally { await resources.scaffold?.close() }
  })
  const scaffold = await launchWebScaffold()
  resources.scaffold = scaffold
  const browser = await chromium.launch()
  resources.browser = browser
  const page = await browser.newPage({ locale: tag, viewport: { width: 1440, height: 960 } })
  const tripwire = watchConsole(page)
  onTestFailed(() => saveFailureShot(page, `forge-preview-${id}`))
  await page.goto(scaffold.authenticatedUrl)
  await expect.poll(() => page.locator('html').getAttribute('lang')).toBe('en')
  await page.getByRole('button', { name: 'Plugins', exact: true }).click()
  const card = page.locator('[data-plugin-package="@kinetick-labs/kh-experimental-forge-bundle"]')
  expect(await card.getByRole('switch').count()).toBe(0)
  await card.getByRole('button').click()
  const detail = page.locator('[data-plugin-detail="@kinetick-labs/kh-experimental-forge-bundle"]')
  const image = detail.locator('[data-plugin-preview]').getByRole('img', { name: forgePreviewAlt, exact: true })
  await image.waitFor()
  await image.evaluate(async (node: HTMLImageElement) => { await node.decode() })
  expect(await image.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.naturalHeight])).toEqual([640, 360])
  expect(tripwire.pageErrors).toEqual([])
})
