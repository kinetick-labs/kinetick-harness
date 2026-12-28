/** English package resources fall back for a Japanese browser through the real plugin manager. */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser } from 'playwright'
import { expect, it, onTestFailed, onTestFinished } from 'vitest'
import { captureStableAria, compareOrRefreshGolden, launchWebScaffold, watchConsole, webSnapshotMode, type WebScaffold } from './scaffold.ts'
import { experimentalBundleDescription, saveFailureShot } from './support.ts'

const { version: autoReviewVersion } = JSON.parse(await readFile(
  new URL('../../../packages/experimental/auto-review/package.json', import.meta.url), 'utf8',
)) as { version: string }

it('falls back to English plugin titles and descriptions for a Japanese browser', async () => {
  const resources: { scaffold?: WebScaffold; browser?: Browser } = {}
  onTestFinished(async () => {
    try { await resources.browser?.close() } finally { await resources.scaffold?.close() }
  })
  const scaffold = await launchWebScaffold()
  resources.scaffold = scaffold
  const browser = await chromium.launch()
  resources.browser = browser
  const page = await browser.newPage({ locale: 'ja-JP', viewport: { width: 1440, height: 960 } })
  const tripwire = watchConsole(page)
  onTestFailed(() => saveFailureShot(page, 'japanese-plugin-metadata'))
  await page.goto(scaffold.authenticatedUrl)
  await page.getByRole('button', { name: 'Plugins', exact: true }).click()
  const panel = page.locator('[data-plugin-panel]')
  const title = panel.getByRole('button', { name: 'Auto authorization review', exact: true })
  await title.click()
  const detail = page.locator('[data-plugin-detail="@kinetick-labs/kh-experimental-auto-review"]')
  await detail.getByText(experimentalBundleDescription('auto-review', 'en'), { exact: true }).first().waitFor()
  const expected = fileURLToPath(new URL('./expected/japanese-plugin-metadata/card.expected.md', import.meta.url))
  await compareOrRefreshGolden(expected,
    await captureStableAria(page, '[data-plugin-detail="@kinetick-labs/kh-experimental-auto-review"]', scaffold.workspaceCwd, {
      replacements: [[autoReviewVersion, '{{version}}']],
    }), webSnapshotMode())
  expect(tripwire.warnings).toEqual([])
  expect(tripwire.pageErrors).toEqual([])
})
