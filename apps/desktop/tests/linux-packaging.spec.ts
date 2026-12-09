/** Behavior of the artifact-only Linux AppImage packaging target. */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  desktopElectronBuilderArguments,
  parseDesktopPackageInvocation,
  resolveDesktopPackageTarget,
} from '../scripts/package-target.ts'
import { localLinuxPackageEnvironment, validateDesktopPackageEnvironment } from '../scripts/desktop-package-environment.mjs'
import { desktopTargetBuildPaths, resolveDesktopPackagingTarget } from '../scripts/desktop-build-paths.mjs'
import { resolveLinuxPackageSettings } from '../scripts/linux-package-settings.mjs'
import { prepareDesktopCli } from '../scripts/prepare-cli.ts'

const APP_ROOT = new URL('..', import.meta.url).pathname

describe('linux AppImage packaging', () => {
  it('resolves the target, its paths, and its electron-builder selectors', () => {
    const target = resolveDesktopPackageTarget('linux-x64', 'linux', 'x64')
    expect(target).toMatchObject({ name: 'linux-x64', platform: 'linux', arch: 'x64', published: false })
    expect(resolveDesktopPackagingTarget({}, 'linux', 'x64')).toBe('linux-x64')
    expect(desktopTargetBuildPaths('linux-x64').artifacts).toContain(join('targets', 'linux-x64', 'artifacts'))
    expect(desktopElectronBuilderArguments(target, false)).toEqual([
      'exec', 'electron-builder', '--config', 'electron-builder.config.mjs', '--linux', '--x64', '--publish', 'never',
    ])
    expect(desktopElectronBuilderArguments(target, true)).toContain('--dir')
  })

  it('parses an unsigned invocation and rejects the signing-only flags', () => {
    const invocation = parseDesktopPackageInvocation(['linux-x64', '--unsigned'], 'linux', 'x64')
    expect(invocation).toMatchObject({ unsigned: true, directory: false, prepareOnly: false })
    expect(parseDesktopPackageInvocation([], 'linux', 'x64').target.name).toBe('linux-x64')
    expect(() => parseDesktopPackageInvocation(['linux-x64', '--skip-notarization'], 'linux', 'x64'))
      .toThrow(/requires a signed macOS build/u)
    expect(() => parseDesktopPackageInvocation(['linux-x64', '--unsigned', '--prepare-only'], 'linux', 'x64'))
      .toThrow(/cannot use --prepare-only/u)
  })

  it('keeps ambient release settings and signing identity out of the artifact build', () => {
    const environment = localLinuxPackageEnvironment({
      KH_DESKTOP_APP_ID: 'com.example.release',
      KH_DESKTOP_MACOS_SIGNING_IDENTITY: 'Example Company (TEAMID1234)',
      APPLE_TEAM_ID: 'TEAMID1234',
      DOWNLOAD_TEST_COS_SECRET_ID: 'secret',
      KH_DESKTOP_WINDOWS_CER_FILE: '/tmp/certificate.cer',
      PATH: '/usr/bin',
    })
    expect(environment).toEqual({
      KH_DESKTOP_APP_ID: 'com.deepseek.harness',
      KH_DESKTOP_UNSIGNED: '1',
      PATH: '/usr/bin',
    })
  })

  it('validates the Linux worker limit and skips the update policy service', () => {
    const target = resolveDesktopPackageTarget('linux-x64', 'linux', 'x64')
    const environment = { ...localLinuxPackageEnvironment({}), KH_DESKTOP_NPM_REGISTRY: 'https://registry.example.com' }
    expect(() => { validateDesktopPackageEnvironment(environment, target, { unsigned: true }) }).not.toThrow()
    expect(resolveLinuxPackageSettings({})).toEqual({ packConcurrency: 4 })
    expect(resolveLinuxPackageSettings({ KH_DESKTOP_LINUX_PACK_CONCURRENCY: '8' })).toEqual({ packConcurrency: 8 })
    expect(() => resolveLinuxPackageSettings({ KH_DESKTOP_LINUX_PACK_CONCURRENCY: '0' })).toThrow(/positive integer/u)
    expect(() => resolveLinuxPackageSettings({ KH_DESKTOP_LINUX_PACK_CONCURRENCY: 'four' })).toThrow(/positive integer/u)
  })

  it('installs an executable launcher that starts the packaged application', () => {
    const directory = mkdtempSync(join(tmpdir(), 'kh-linux-cli-'))
    try {
      prepareDesktopCli(directory, 'linux')
      const command = join(directory, 'bin', 'kh')
      expect(readFileSync(command, 'utf8')).toBe(readFileSync(join(APP_ROOT, 'cli', 'kh-linux'), 'utf8'))
      expect(statSync(command).mode & 0o111).not.toBe(0)
      expect(readFileSync(command, 'utf8')).toContain('$app/kinetick-harness')
      // The launcher is POSIX shell: an invalid one fails to parse even without an application to start.
      expect(() => execFileSync('sh', ['-n', command], { encoding: 'utf8' })).not.toThrow()
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })

  it('targets the AppImage format with the packaged executable name', async () => {
    const { createElectronBuilderConfig } = await import('../scripts/electron-builder-config.mjs')
    const environment = {
      ...localLinuxPackageEnvironment({}),
      KH_DESKTOP_NPM_REGISTRY: 'https://registry.example.com',
      KH_DESKTOP_TARGET_PLATFORM: 'linux',
      KH_DESKTOP_TARGET_ARCH: 'x64',
    }
    const config = createElectronBuilderConfig(environment, 'linux', 'x64')
    expect(config.linux.target).toEqual(['AppImage'])
    expect(config.linux.executableName).toBe('kinetick-harness')
    expect(config.linux.icon.endsWith(join('resources', 'icon.png'))).toBe(true)
    // An artifact-only build publishes no feed and declares no mandatory-update policy.
    expect(config.publish).toBeNull()
    expect(config.extraMetadata.khMandatoryUpdatePolicy).toBeUndefined()
    expect(config.win.target).toEqual(['nsis'])
    expect(config.extraMetadata.khDesktopUpdateChannel).toBe('stable')
  })
})
