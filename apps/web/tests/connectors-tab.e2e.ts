/**
 * The Connectors section inside the Installed workspace lists official connectors before Experimental plugins,
 * deduplicates installed connectors from the Installed group, switches an installed one, shows a missing one with its
 * packed feature preview, and installs it at the running KH version.
 */
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser } from 'playwright'
import { expect, it, onTestFinished } from 'vitest'
import { captureStableAria, compareOrRefreshGolden, launchWebScaffold, webSnapshotMode, type WebScaffold } from './scaffold.ts'
import { connectFreshWorkspaceEn, ZH_BROWSER_LOCALE } from './support.ts'

const BUNDLE = '@kinetick-labs/kh-client-ui-connectors'
const FEISHU = '@kinetick-labs/kh-feishu'
const WECOM = '@kinetick-labs/kh-wecom'
const _EXPECTED = fileURLToPath(new URL('./expected/connectors-tab/connectors-tab.expected.md', import.meta.url))
const EXPECTED_PAGE = fileURLToPath(new URL('./expected/connectors-tab/connector-page.expected.md', import.meta.url))

it('keeps connector labels usable during a cold icon request and omits skeletons on cached panel return', async () => {
  const scaffold = await launchWebScaffold({
    profile: { packages: [], bundles: [BUNDLE] },
    extraOverlayPath: fileURLToPath(new URL('./pin-browse-picker.overlay.yml', import.meta.url)),
  })
  try {
    const browser = await chromium.launch()
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: ZH_BROWSER_LOCALE, reducedMotion: 'reduce' })
      const release = Promise.withResolvers<undefined>()
      try {
        const page = await context.newPage()
        const assets = await readdir(new URL('../../../packages/experimental/client-ui-connectors/lib/assets/', import.meta.url))
        const feishuAssets = assets.filter(name => /^feishu-[a-f\d]{12}\.svg$/.test(name))
        expect(feishuAssets).toHaveLength(1)
        const iconUrl = new URL(`plugins/${BUNDLE}/assets/${feishuAssets[0]}`, `${scaffold.baseUrl}/`).href
        const fetched = Promise.withResolvers<{ status: number; contentType: string | undefined }>()
        let requests = 0
        page.on('request', (request) => { if (request.url() === iconUrl) requests++ })
        await context.route(iconUrl, async (route) => {
          try {
            const response = await route.fetch()
            fetched.resolve({ status: response.status(), contentType: response.headers()['content-type'] })
            await release.promise
            await route.fulfill({ response })
          } catch (error) {
            fetched.reject(error)
            throw error
          }
        }, { times: 1 })
        await page.goto(scaffold.authenticatedUrl)
        await connectFreshWorkspaceZh(page, scaffold.workspaceCwd)
        const navigation = page.getByRole('navigation', { name: 'Global panels' })
        const plugins = navigation.getByRole('button', { name: 'Plugins', exact: true })
        await plugins.click()
        const response = await fetched.promise
        expect(response.status).toBe(200)
        expect(response.contentType).toContain('image/svg+xml')
        const panel = page.locator('[data-plugin-panel]')
        const section = panel.locator('[data-mine-group="connectors"]')
        const feishu = section.locator(`[data-plugin-package="${FEISHU}"]`)
        const button = feishu.getByRole('button', { name: 'Feishu', exact: true })
        const skeleton = feishu.locator('span[data-plugin-icon-skeleton]')
        await skeleton.waitFor({ state: 'visible' })
        expect(await button.isVisible()).toBe(true)
        expect(await button.isEnabled()).toBe(true)
        expect(await skeleton.evaluate((element) => {
          const rect = element.getBoundingClientRect()
          return { width: rect.width, height: rect.height }
        })).toEqual({ width: 22, height: 22 })
        expect(await feishu.locator('img').evaluate((image: HTMLImageElement) => ({ complete: image.complete, width: image.naturalWidth })))
          .toEqual({ complete: false, width: 0 })
        const otherIcons = section.locator(`[data-plugin-package]:not([data-plugin-package="${FEISHU}"]) img`)
        await expect.poll(() => otherIcons.evaluateAll(images => images.length > 0 && images.every(image =>
          image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
        ))).toBe(true)
        expect(await section.locator(`[data-plugin-package]:not([data-plugin-package="${FEISHU}"]) [data-plugin-icon-skeleton]`).count()).toBe(0)
        await button.click()
        await panel.locator('[data-connector-detail="feishu"]').waitFor()
        expect(await skeleton.isVisible()).toBe(true)
        release.resolve(undefined)
        await expect.poll(() => feishu.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
        await skeleton.waitFor({ state: 'detached' })
        await context.unrouteAll({ behavior: 'wait' })
        const coldRequests = requests
        expect(coldRequests).toBe(1)
        const originalImage = await feishu.locator('img').elementHandle()
        await navigation.getByRole('button', { name: 'Automation tasks', exact: true }).click()
        await panel.waitFor({ state: 'detached' })
        expect(await originalImage?.evaluate((image: HTMLImageElement) => image.isConnected)).toBe(false)
        // A cached ref may remove a committed skeleton before paint; count only visible animation-frame samples.
        const observation = await page.evaluateHandle((packageName) => {
          const state = { skeletons: 0, cachedImages: 0 }
          const frames = new Set<number>()
          const rowSelector = `[data-mine-group="connectors"] [data-plugin-package="${packageName}"]`
          const observer = new MutationObserver((records) => {
            for (const record of records) for (const node of record.addedNodes) {
              if (!(node instanceof Element)) continue
              for (const image of [node, ...node.querySelectorAll('img')]) {
                if (image instanceof HTMLImageElement && image.closest(rowSelector) !== null
                  && image.complete && image.naturalWidth > 0) state.cachedImages++
              }
            }
            const frame = requestAnimationFrame(() => {
              frames.delete(frame)
              for (const skeleton of document.querySelectorAll(`${rowSelector} [data-plugin-icon-skeleton]`)) {
                const style = getComputedStyle(skeleton)
                const rect = skeleton.getBoundingClientRect()
                if (skeleton.isConnected && style.display !== 'none' && style.visibility !== 'hidden'
                  && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0) state.skeletons++
              }
            })
            frames.add(frame)
          })
          observer.observe(document.documentElement, { childList: true, subtree: true })
          return { state, observer, frames }
        }, FEISHU)
        try {
          await plugins.click()
          await button.waitFor({ state: 'visible' })
          const warmImage = await feishu.locator('img').evaluate((image: HTMLImageElement) => ({ complete: image.complete, width: image.naturalWidth }))
          const observed = await observation.evaluate(async ({ state }) => {
            await new Promise<void>((resolve) => { requestAnimationFrame(() => { resolve() }) })
            return state
          })
          const transfers = await page.evaluate(url => performance.getEntriesByName(url)
            .filter(entry => entry instanceof PerformanceResourceTiming)
            .map(entry => ({ transferSize: entry.transferSize, encodedBodySize: entry.encodedBodySize })), iconUrl)
          const evidence = { coldRequests, warmRequests: requests - coldRequests, warmImage, observed, transfers }
          expect(evidence, 'same-document image cache must avoid another request').toMatchObject({ warmRequests: 0, warmImage: { complete: true } })
          expect(warmImage.width).toBeGreaterThan(0)
          expect(observed.cachedImages, JSON.stringify(evidence)).toBeGreaterThan(0)
          expect(observed.skeletons, JSON.stringify(evidence)).toBe(0)
          expect(await skeleton.count()).toBe(0)
          await compareOrRefreshGolden(
            fileURLToPath(new URL('./expected/connectors-tab/icon-loading.expected.md', import.meta.url)),
            [
              '# Connector icon loading', '',
              `Cold image requests: ${coldRequests}`,
              `Warm image requests: ${evidence.warmRequests}`,
              `Warm image complete: ${warmImage.complete}`,
              `Warm image has pixels: ${warmImage.width > 0}`,
              `Cached image observed on insertion: ${observed.cachedImages > 0}`,
              `Warm visible skeleton frames: ${observed.skeletons}`,
            ].join('\n'),
            webSnapshotMode(),
          )
        } finally {
          await observation.evaluate(({ observer, frames }) => {
            observer.disconnect()
            for (const frame of frames) cancelAnimationFrame(frame)
            frames.clear()
          })
          await observation.dispose()
        }
      } finally {
        release.resolve(undefined)
        try { await context.unrouteAll({ behavior: 'wait' }) } finally { await context.close() }
      }
    } finally { await browser.close() }
  } finally { await scaffold.close() }
})

/**
 * A stand-in connector bundle: its patch inserts its own row, an empty plugin. The workspace's connector package of the
 * same name resolves first as the bundle layer and inserts the same row, which imports this entry.
 */
const connectorFiles = (name: string, id: string, version: string) => ({
  'package.json': JSON.stringify({ name, version, type: 'module', main: 'index.js', kh: { bundle: { patch: './cordis.patch.yml' } } }),
  'cordis.patch.yml': `- insert:\n    - id: ${id}\n      name: '${name}'\n`,
  'index.js': 'export function apply() {}\n',
})

it('lists official connectors in the Installed workspace section, switches an installed one, previews a missing one, and installs it at the running KH version', async () => {
  const root = await mkdtemp(join(tmpdir(), 'connectors-tab-web-'))
  const owned: { scaffold?: WebScaffold; browser?: Browser } = {}
  onTestFinished(async () => {
    try { await owned.browser?.close() } finally {
      try { await owned.scaffold?.close() } finally { await rm(root, { recursive: true, force: true }) }
    }
  })
  const { version } = JSON.parse(await readFile(new URL('../../../package.json', import.meta.url), 'utf8')) as { version: string }
  const feishuDir = join(root, 'feishu')
  await mkdir(feishuDir)
  for (const [file, text] of Object.entries(connectorFiles(FEISHU, 'feishu', '1.0.0'))) await writeFile(join(feishuDir, file), text)
  const overlay = join(root, 'cordis.patch.yml')
  await writeFile(overlay, `- id: plugin-manager\n  config: ${JSON.stringify({ pnpmCommand: process.execPath })}\n`)
  const scaffold = owned.scaffold = await launchWebScaffold({
    profile: { packages: [{ dir: feishuDir, enabled: true }], bundles: [BUNDLE] }, extraOverlayPath: overlay,
  })
  // Node stands in for pnpm and runs the profile directory's file named after the subcommand: `config` names the
  // registry, `view` answers with the WeCom bundle at the asked version, and `add` records its arguments and installs it.
  const profile = join(scaffold.harnessHome, 'profiles', 'scaffold')
  const wecom = connectorFiles(WECOM, 'wecom', version)
  await writeFile(join(profile, 'config'), 'console.log("https://registry.npmjs.org/")\n')
  await writeFile(join(profile, 'view'), `console.log(${JSON.stringify(wecom['package.json'])})\n`)
  await writeFile(join(profile, 'add'), `
    const fs = require('node:fs')
    fs.writeFileSync('.added', JSON.stringify(process.argv.slice(2)))
    fs.mkdirSync('node_modules/${WECOM}', { recursive: true })
    for (const [file, text] of Object.entries(${JSON.stringify(wecom)})) fs.writeFileSync('node_modules/${WECOM}/' + file, text)
    const manifest = JSON.parse(fs.readFileSync('package.json', 'utf8'))
    fs.writeFileSync('package.json', JSON.stringify({ ...manifest, dependencies: { ...manifest.dependencies, '${WECOM}': '${version}' } }))
  `)
  const browser = owned.browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: ZH_BROWSER_LOCALE, reducedMotion: 'reduce' })
  await page.goto(scaffold.authenticatedUrl)
  await connectFreshWorkspaceEn(page, scaffold.workspaceCwd)
  await page.getByRole('navigation', { name: 'Global panels' }).getByRole('button', { name: 'Plugin', exact: true }).click()
  const panel = page.locator('[data-plugin-panel]')
  const tab = panel.getByRole('tab', { name: 'Connectors', exact: true })
  await tab.waitFor()
  // An installed connector keeps its card on Installed.
  await panel.locator(`[data-plugin-package="${FEISHU}"]`).waitFor()

  await tab.click()
  const feishu = panel.locator('[data-connector="feishu"]')
  await feishu.getByRole('button', { name: 'Open Feishu', exact: true }).waitFor()
  const feishuSwitch = (checked: boolean) => feishu.getByRole('switch', { name: 'Feishu', exact: true, checked })
  await feishuSwitch(true).waitFor()
  await feishuSwitch(true).click()
  await feishuSwitch(false).waitFor()
  await feishuSwitch(false).click()
  await feishuSwitch(true).waitFor()
  expect(await panel.locator(`[data-plugin-detail="${FEISHU}"]`).count()).toBe(0)
  // The row opens the page as an Installed card does: a click on its description reaches the name button.
  const clickDescription = async (row: Locator, text: string): Promise<void> => {
    const description = (await row.getByText(text).boundingBox())!
    const rowBox = (await row.boundingBox())!
    const position = { x: description.x - rowBox.x + description.width / 2, y: description.y - rowBox.y + description.height / 2 }
    await row.click({ position })
  }
  await clickDescription(feishu, 'Use Feishu documents, messages, and other authorized features in conversations.')
  await panel.locator(`[data-plugin-detail="${FEISHU}"]`).waitFor()
  await panel.getByRole('button', { name: 'Back to plugins', exact: true }).click()
  await feishu.waitFor()

  // A connector the profile does not hold opens a page of the tab's own the same way. The page shows the feature
  // preview packed with the tab, and the Plugins page's crumb leads back to the list.
  const wecomRow = panel.locator('[data-connector="wecom"]')
  await clickDescription(wecomRow, 'Use WeCom docs, calendar, meetings, to-dos, and messages in conversations.')
  const wecomPage = panel.locator('[data-connector-page="wecom"]')
  const preview = wecomPage.getByRole('img', { name: 'WeCom FeaturePreview', exact: true })
  await expect.poll(() => preview.evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight])).toEqual([640, 300])
  await compareOrRefreshGolden(EXPECTED_PAGE, await captureStableAria(page, '[data-connectors]', scaffold.workspaceCwd), webSnapshotMode())
  await panel.getByRole('button', { name: 'Back Connectors', exact: true }).click()

  // Install hands the page's dialog the connector at the running KH version; the dialog names it by the tab's title.
  await wecomRow.getByRole('button', { name: 'Install WeCom', exact: true }).click()
  const dialog = page.getByRole('dialog')
  const enableNow = dialog.getByRole('button', { name: 'Enable now', exact: true })
  await enableNow.waitFor({ timeout: 20_000 })
  await dialog.getByText('WeCom', { exact: true }).waitFor()
  expect(JSON.parse(await readFile(join(profile, '.added'), 'utf8'))).toContain(`${WECOM}@${version}`)
  await enableNow.click()
  await panel.locator(`[data-plugin-detail="${WECOM}"]`).waitFor()

  // Switching the Connectors bundle off removes only the section: the connectors stay installed in the Installed group.
  const connectorBundle = panel.locator(`[data-plugin-package="${BUNDLE}"]`)
  await connectorBundle.getByRole('button').click()
  await panel.locator(`[data-plugin-detail="${BUNDLE}"]`).getByRole('switch').first().click()
  await connectorsSection.waitFor({ state: 'detached' })
  expect(await panel.locator(`[data-mine-group="installed"] [data-plugin-package="${FEISHU}"]`).count()).toBe(1)
  expect(await panel.locator(`[data-mine-group="installed"] [data-plugin-package="${WECOM}"]`).count()).toBe(1)
})
