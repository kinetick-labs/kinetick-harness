/** Explicit patch overlays bypass bundle admission and must not import an absent native provider. */
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import Loader, { interpolate, type EntryOptions } from '@deepseek-ai/cordis-plugin-loader'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'
import { mountAgentLoopTestDependencies } from '@kinetick-labs/kh-agent-loop-testkit'
import { auditStartupEntries } from '@kinetick-labs/kh-app-boot'
import AppCast from '@kinetick-labs/kh-app-cast'
import ComputerUseRegistry from '@kinetick-labs/kh-computer-use'
import * as Cua from '@kinetick-labs/kh-cua'
import * as Animations from '@kinetick-labs/kh-cua-animations'
import * as Mac from '@kinetick-labs/kh-cua-macos'
import FrameForwarding from '@kinetick-labs/kh-frame-forwarding'
import Subprocess from '@kinetick-labs/kh-subprocess'
import { expect, it, onTestFinished, vi } from 'vitest'
import * as macHelper from '../../../computer-use/cua-macos/src/native-build.ts'
import ComputerUseGroup from '../../../computer-use/cua/src/runtime-group.ts'

it('boots the Web Computer Use rows after an explicit skip and enables the next prebuilt helper without spawning', async () => {
  const root = await mkdtemp(join(tmpdir(), 'kh-web-cua-'))
  onTestFinished(() => rm(root, { recursive: true, force: true }))
  const packageRoot = join(root, 'packages/computer-use/cua-macos')
  const prepared = join(packageRoot, 'native/.build/prepared/arm64')
  const generation = 'a'.repeat(64)
  const directory = join(prepared, generation, 'KH Computer Use Dev.app/Contents/MacOS')
  await mkdir(directory, { recursive: true })
  await writeFile(join(root, 'package.json'), '{"name":"@kinetick-labs/kh-root"}')
  await writeFile(join(directory, 'kh-cua-native'), '', { mode: 0o755 })
  const resolve = macHelper.resolveNativeExecutable
  const architecture = vi.spyOn(macHelper, 'nativeHostArchitecture').mockReturnValue('arm64')
  const locate = vi.spyOn(macHelper, 'resolveNativeExecutable').mockImplementation(spec => resolve({ ...spec, packageRoot }))
  onTestFinished(() => { locate.mockRestore(); architecture.mockRestore() })
  const ctx = new Context()
  onTestFinished(() => ctx.fiber.dispose())
  await mountAgentLoopTestDependencies(ctx)
  await ctx.plugin(Subprocess, [])
  const spawn = vi.fn(() => { throw new Error('Unexpected native process during Web activation') })
  Object.assign(ctx.subprocess, { spawn })
  await ctx.plugin(Loader)
  Object.assign(ctx.loader.builtins, {
    'ui-cua': Cua, 'cua-runtime': ComputerUseGroup, 'cua-provider-registry': ComputerUseRegistry,
    'cua-macos': Mac, 'frame-forwarding': FrameForwarding, 'app-cast': AppCast, 'cua-animations': Animations,
  })
  const patch = parseEntryYaml(await readFile(new URL('../cua.patch.yml', import.meta.url), 'utf8')) as { insert: EntryOptions[] }[]
  const select = (entry: EntryOptions): EntryOptions => ({
    ...entry, name: `cordis:${entry.id}`, disabled: Boolean(interpolate({ process: { platform: 'darwin' } }, entry.disabled)),
    ...entry.group ? { config: (entry.config as EntryOptions[]).map(select) } : {},
  })
  for (const variant of ['skipped', 'dev'] as const) {
    await writeFile(join(prepared, 'selection.json'), JSON.stringify(variant === 'skipped' ? { variant } : { variant, generation }))
    await ctx.loader.root.update(patch[0]!.insert.map(select))
    await ctx.loader.await()
    const issues = vi.fn()
    await auditStartupEntries(ctx, 'web', issues)
    expect(issues).not.toHaveBeenCalled()
    expect(ctx.computerUse.providerName !== undefined).toBe(variant === 'dev')
    expect(ctx.get('cuaAccess') !== undefined).toBe(variant === 'dev')
    await ctx.loader.root.update([])
    await ctx.loader.await()
  }
  expect(locate).toHaveBeenCalledTimes(2)
  expect(spawn).not.toHaveBeenCalled()
})

it.each(['darwin', 'win32', 'linux'])('loads the exported patch directly on %s and selects its native provider', async (platform) => {
  const patch = parseEntryYaml(await readFile(new URL('../cua.patch.yml', import.meta.url), 'utf8')) as { insert: EntryOptions[] }[]
  const rows = patch[0]!.insert.find(entry => entry.id === 'cua-runtime')!.config as EntryOptions[]
  for (const id of ['cua-macos', 'cua-windows']) {
    const row = rows.find(entry => entry.id === id)
    expect(row?.name).toBe(`@kinetick-labs/kh-${id}`)
    expect(row?.config).toEqual({ agentPreset: 'ptc' })
  }
  const ctx = new Context()
  await ctx.plugin(Loader)
  if (!ctx.loader.internal) throw new Error('Loader module importer is unavailable')
  const imported = vi.spyOn(ctx.loader.internal, 'import').mockImplementation(async (name: string) => {
    if (platform !== 'darwin' && name === '@kinetick-labs/kh-cua-macos') {
      throw new Error('native provider is absent from this installation')
    }
    if (name === '@kinetick-labs/kh-cua/runtime-group') return { default: ComputerUseGroup }
    return { name, apply: () => {} }
  })
  try {
    const selected = rows.map(row => ({ ...row, disabled: Boolean(interpolate({ process: { platform } }, row.disabled)) }))
    for (const row of patch[0]!.insert) {
      await ctx.loader.create(row.group ? { ...row, config: selected } : {
        ...row, disabled: Boolean(interpolate({ process: { platform } }, row.disabled)),
      })
    }
    await ctx.loader.await()
    expect(imported.mock.calls.map(call => call[0])).not.toContain('@kinetick-labs/kh-computer-use')
    const disable = platform === 'linux' ? undefined : ctx.provide('cuaEnabled', true)
    await ctx.loader.await()
    const imports = imported.mock.calls.map(call => call[0])
    expect(imports.includes('@kinetick-labs/kh-cua')).toBe(platform !== 'linux')
    expect(imports.includes('@kinetick-labs/kh-computer-use')).toBe(platform !== 'linux')
    expect(imports.includes('@kinetick-labs/kh-cua-macos')).toBe(platform === 'darwin')
    expect(imports.includes('@kinetick-labs/kh-cua-windows')).toBe(platform === 'win32')
    if (platform === 'darwin') {
      await Promise.resolve(disable?.())
      await ctx.loader.await()
      expect([...ctx.loader.entries()].some(entry => entry.options.id === 'cua-macos')).toBe(false)
    }
  } finally {
    await ctx.fiber.dispose()
    imported.mockRestore()
  }
})
