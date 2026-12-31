// A real Host/Remote/browser composition with a controllable package-manager process:
// the dialog offers the official registry and a typed address, not npmmirror, and an
// install that loses its first registry mid-run still moves on to the Host fallback.
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { expect, it, onTestFinished } from 'vitest'
import { launchWebScaffold, captureStableAria, compareOrRefreshGolden, webSnapshotMode, watchConsole, type WebScaffold } from './scaffold.ts'
import { ZH_BROWSER_LOCALE } from './support.ts'
import { expectSelectableTerminalCommand } from './terminal-command-browser.ts'

const MIRROR = 'https://registry.npmmirror.com/'

it('omits the npmmirror choice from manual install and still falls back after a registry failure', async () => {
  const scratch = await mkdtemp(join(tmpdir(), 'kh-install-registry-'))
  onTestFinished(() => rm(scratch, { recursive: true, force: true }))
  const overlay = join(scratch, 'cordis.patch.yml')
  await writeFile(overlay, `- id: plugin-manager\n  config: ${JSON.stringify({ pnpmCommand: process.execPath })}\n`
    + `- id: ui-plugin-manager\n  config: ${JSON.stringify({ registryProbeEnabled: false })}\n`)
  let scaffold: WebScaffold | undefined
  try {
    scaffold = await launchWebScaffold({ profile: { packages: [] }, extraOverlayPath: overlay })
    const browser = await chromium.launch()
    try {
      const profile = join(scaffold.harnessHome, 'profiles', 'scaffold')
      const manifestPath = join(profile, 'package.json')
      // Node stands in for pnpm. `config` names npm's own registry as pnpm's own, so the mirror is a fallback for it.
      // `view` answers only when asked at the mirror: pnpm's own registry times out, the way an unreachable
      // registry.npmjs.org does, and pnpm prints the refusal as JSON on stdout. `add` fails its first run wherever
      // it is asked, naming the registry, and installs the package on the next; the Host moves it on to the next registry.
      await writeFile(join(profile, 'config'), 'console.log("https://registry.npmjs.org/")\n')
      await writeFile(join(profile, 'view'), `
        require('node:fs').appendFileSync('.registry-lookups', JSON.stringify(process.argv) + '\\n');
        if (!process.argv.includes('--registry=${MIRROR}')) {
          console.log(JSON.stringify({ error: { code: 'ERR_PNPM_META_FETCH_FAIL', message: 'GET https://registry.npmjs.org/mirrored-package: request timed out (ETIMEDOUT)' } }));
          process.exitCode = 1;
        } else {
          console.log(JSON.stringify({ name: 'mirrored-package', version: '2.0.0', kh: { bundle: { patch: './cordis.patch.yml' } } }));
        }
      `)
      await writeFile(join(profile, 'add'), `
        import('node:fs').then(fs => {
        if (!fs.existsSync('.first-run')) {
          fs.writeFileSync('.first-run', '');
          fs.writeFileSync('pnpm-lock.yaml', 'partial lockfile');
          console.error('ERR_PNPM_META_FETCH_FAIL  GET https://registry.npmmirror.com/mirrored-package: socket hang up');
          process.exitCode = 1;
          return;
        }
        fs.mkdirSync('node_modules/mirrored-package', { recursive: true });
        fs.writeFileSync('node_modules/mirrored-package/package.json', JSON.stringify({ name: 'mirrored-package', version: '2.0.0', kh: { bundle: { patch: './cordis.patch.yml' } } }));
        fs.writeFileSync('node_modules/mirrored-package/cordis.patch.yml', '[]\\n');
        fs.writeFileSync('package.json', JSON.stringify({ ...JSON.parse(fs.readFileSync('package.json', 'utf8')), dependencies: { 'mirrored-package': '2.0.0' } }));
        console.log('Installed from ' + (process.argv.find(arg => arg.startsWith('--registry=')) ?? 'the registry pnpm names'));
        });
      `)
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, locale: ZH_BROWSER_LOCALE })
      const tripwire = watchConsole(page)
      await page.goto(scaffold.authenticatedUrl)
      await page.waitForSelector('[class*="frame"]')
      if (await page.getByRole('dialog', { name: 'Settings' }).count() > 0) await page.keyboard.press('Escape')
      await page.getByRole('navigation', { name: 'Global panels' }).getByRole('button', { name: 'Plugins', exact: true }).click()
      const panel = page.locator('[data-plugin-panel]')
      await panel.getByRole('button', { name: 'Add plugin', exact: true }).click()
      const dialog = page.getByRole('dialog')
      const registryToggle = dialog.getByRole('button', { name: 'Registry Official npm registry', exact: true })
      await registryToggle.waitFor()
      expect(await page.getByRole('radio').count()).toBe(0)
      await registryToggle.click()
      const options = page.getByRole('group', { name: 'The npm registry the plugin is downloaded from', exact: true })
      expect(await options.getByRole('radio', { name: 'Official npm registry registry.npmjs.org', exact: true }).isChecked()).toBe(true)
      expect(await options.getByRole('radio', { name: /npmmirror|Mainland China/ }).count()).toBe(0)
      expect(await options.getByRole('radio').count()).toBe(2)
      await compareOrRefreshGolden(fileURLToPath(new URL('./expected/plugin-install-registry/official-default.expected.md', import.meta.url)),
        await captureStableAria(page, '[data-install-registry]', scaffold.workspaceCwd), webSnapshotMode())
      await dialog.getByRole('textbox', { name: 'Package name or address' }).fill('mirrored-package')
      const picker = (await captureStableAria(page, '[data-install-registry]', scaffold.workspaceCwd))
        .split(process.execPath).join('{{node}}')
        .split(scaffold.harnessHome).join('{{harnessHome}}')
      await compareOrRefreshGolden(fileURLToPath(new URL('./expected/plugin-install-registry/picker.expected.md', import.meta.url)), picker, webSnapshotMode())
      // The options float over the dialog rather than inside it: the card keeps its height with them open, and Escape folds them.
      expect(await dialog.locator('[data-install-registry]').count()).toBe(0)
      await page.keyboard.press('Escape')
      await options.waitFor({ state: 'detached' })
      await dialog.getByRole('button', { name: 'Registry Official npm registry', exact: true }).waitFor()
      await dialog.getByRole('button', { name: 'Install', exact: true }).click()
      // The check asked pnpm's own registry first, then the fallback that answered; the run that lost the fallback
      // sent the install on to the next registry, which finished it.
      await dialog.getByRole('button', { name: 'Enable now', exact: true }).waitFor({ timeout: 20_000 })
      await dialog.getByText('Version 2.0.0', { exact: true }).waitFor()
      const lookups = (await readFile(join(profile, '.registry-lookups'), 'utf8')).trim().split('\n')
        .map(line => JSON.parse(line) as string[])
      expect(lookups.map(call => call.filter(argument => argument.startsWith('--registry=')))).toEqual([
        [], ['--registry=' + MIRROR], ['--registry=' + MIRROR], [],
      ])
      await dialog.getByRole('button', { name: 'Show install details', exact: true }).click()
      await dialog.getByText('Installed from the registry pnpm names', { exact: true }).waitFor()
      await dialog.getByText('Attempt 1 · registry.npmmirror.com', { exact: true }).waitFor()
      await dialog.getByText('Attempt 2 · Official npm registry', { exact: true }).waitFor()
      await expectSelectableTerminalCommand(page, dialog.locator('[data-terminal]').first(),
        `pnpm add mirrored-package --registry=${MIRROR}`, 380, 'Command line 1')
      expect(JSON.parse(await readFile(manifestPath, 'utf8'))).toMatchObject({ dependencies: { 'mirrored-package': '2.0.0' } })
      const installed = (await captureStableAria(page, '[role="dialog"]', scaffold.workspaceCwd))
        .split(process.execPath).join('{{node}}')
        .split(scaffold.harnessHome).join('{{harnessHome}}')
        .replace(/operation-[A-Za-z0-9]+/g, 'operation-{{suffix}}')
      await compareOrRefreshGolden(fileURLToPath(new URL('./expected/plugin-install-registry/installed.expected.md', import.meta.url)), installed, webSnapshotMode())
      // On a short window the open details scroll past the card's bottom edge, while the action under them stays in view at full height.
      await page.setViewportSize({ width: 1440, height: 560 })
      const enable = dialog.getByRole('button', { name: 'Enable now', exact: true })
      const logPath = dialog.getByText(/^Full log:/)
      await expect.poll(async () => {
        const [card, action, log] = await Promise.all([dialog.boundingBox(), enable.boundingBox(), logPath.boundingBox()])
        const bottom = card === null ? 0 : card.y + card.height
        return {
          height: action?.height,
          inView: action !== null && action.y + action.height <= bottom,
          detailsBelow: log !== null && log.y > bottom,
        }
      }).toEqual({ height: 40, inView: true, detailsBelow: true })
      await enable.click()
      await panel.getByRole('button', { name: 'Add plugin', exact: true }).click()
      await page.getByRole('dialog').getByRole('button', { name: 'Registry Official npm registry', exact: true }).waitFor()
      expect(tripwire.pageErrors).toEqual([])
    } finally { await browser.close() }
  } finally {
    await scaffold?.close()
  }
})
