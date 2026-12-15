/** Release family discovery, publish order, tag naming, and the bump judgements. */

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { officialClientBuildEnvironment, writeClientBuildRecord } from '../client-build-environment.ts'
import { ON_DEMAND_BUNDLES } from '../../packages/util/official-bundles/src/bundles.ts'
import { releaseFamily, type ReleaseMember } from './families.ts'
import { compareVersions, nextVendorVersion, planPerPackage, planShared, reachesPayload } from './bump.ts'

/**
 * A release member standing in for a manifest on disk.
 * @param directory - repository-relative package directory.
 * @param name - package name.
 * @param manifest - manifest fields the subject reads.
 * @returns The member.
 */
function member(directory: string, name: string, manifest: Record<string, unknown> = {}): ReleaseMember {
  return { directory, name, version: '0.0.1', manifest }
}

const roots: string[] = []

function write(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
}

function buildFixture(environment: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'kh-release-build-'))
  roots.push(root)
  write(join(root, 'package.json'), `${JSON.stringify({ version: environment.KH_CLIENT_VERSION ?? '0.0.1' })}\n`)
  write(join(root, 'apps/web/dist/index.html'), '<main></main>')
  write(join(root, 'packages/client/example/lib/client.js'), 'module.exports = {}\n')
  writeClientBuildRecord(root, environment)
  return root
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
  vi.unstubAllEnvs()
})

describe('release families', () => {
  it('publishes all current experimental packages', () => {
    const members = releaseFamily('kh').members(resolve(import.meta.dirname, '../..'))

    expect(members
      .filter(member => member.directory.startsWith('packages/experimental/'))
      .map(member => member.name)).toEqual([
      '@kinetick-labs/kh-experimental-api-speech-to-text',
      '@kinetick-labs/kh-app-cast',
      '@kinetick-labs/kh-experimental-auto-review',
      '@kinetick-labs/kh-experimental-badge-skill-bundle',
      '@kinetick-labs/kh-experimental-browser-use-chrome-devtools-mcp',
      '@kinetick-labs/kh-experimental-browser-use-playwright-mcp',
      '@kinetick-labs/kh-experimental-browser-use-runtime',
      '@kinetick-labs/kh-experimental-browser-use-stagehand-native',
      '@kinetick-labs/kh-experimental-claude-code-mods',
      '@kinetick-labs/kh-experimental-client-ui-claude-code-mods',
      '@kinetick-labs/kh-client-ui-connectors',
      '@kinetick-labs/kh-experimental-client-ui-cot-translation',
      '@kinetick-labs/kh-client-ui-exec-host',
      '@kinetick-labs/kh-experimental-client-ui-forge',
      '@kinetick-labs/kh-client-ui-im-connector',
      '@kinetick-labs/kh-client-ui-office-frame-forwarding',
      '@kinetick-labs/kh-client-ui-read-aloud',
      '@kinetick-labs/kh-client-ui-sidechat',
      '@kinetick-labs/kh-client-ui-slot-inspector',
      '@kinetick-labs/kh-experimental-client-ui-stats',
      '@kinetick-labs/kh-experimental-client-ui-voice-input',
      '@kinetick-labs/kh-experimental-computer-use-cua-driver-mcp',
      '@kinetick-labs/kh-experimental-computer-use-cua-driver-native',
      '@kinetick-labs/kh-experimental-cot-translation-bundle',
      '@kinetick-labs/kh-cua-animations',
      '@kinetick-labs/kh-cua-bundle',
      '@kinetick-labs/kh-cua-macos',
      '@kinetick-labs/kh-cua-mcp',
      '@kinetick-labs/kh-cua-windows',
      '@kinetick-labs/kh-cua',
      '@kinetick-labs/kh-exec-host-local',
      '@kinetick-labs/kh-exec-host-ssh-config',
      '@kinetick-labs/kh-exec-host-ssh',
      '@kinetick-labs/kh-exec-host',
      '@kinetick-labs/kh-experimental-forge-bundle',
      '@kinetick-labs/kh-experimental-forge-github',
      '@kinetick-labs/kh-forge-gitlab',
      '@kinetick-labs/kh-experimental-forge-session',
      '@kinetick-labs/kh-experimental-forge',
      '@kinetick-labs/kh-frame-forwarding',
      '@kinetick-labs/kh-hook-protocol',
      '@kinetick-labs/kh-hooks-claude-code',
      '@kinetick-labs/kh-hooks-codex',
      '@kinetick-labs/kh-im-bundle',
      '@kinetick-labs/kh-im-connector-lark',
      '@kinetick-labs/kh-im-connector-qq',
      '@kinetick-labs/kh-im-connector',
      '@kinetick-labs/kh-im-session-commands',
      '@kinetick-labs/kh-im-telegram-store',
      '@kinetick-labs/kh-im',
      '@kinetick-labs/kh-experimental-inspector-profile',
      '@kinetick-labs/kh-experimental-inspector',
      '@kinetick-labs/kh-experimental-liveshare-protocol',
      '@kinetick-labs/kh-experimental-liveshare',
      '@kinetick-labs/kh-llm-mock',
      '@kinetick-labs/kh-office-frame-forwarding-bundle',
      '@kinetick-labs/kh-experimental-plugin-market-bundle',
      '@kinetick-labs/kh-experimental-ralph-bundle',
      '@kinetick-labs/kh-read-aloud-bundle',
      '@kinetick-labs/kh-read-aloud',
      '@kinetick-labs/kh-sandbox-policy-git',
      '@kinetick-labs/kh-session-auto-resume',
      '@kinetick-labs/kh-experimental-session-inspector',
      '@kinetick-labs/kh-experimental-session-search',
      '@kinetick-labs/kh-session-title-all-prompts-llm',
      '@kinetick-labs/kh-experimental-session-titles-bundle',
      '@kinetick-labs/kh-skill-badge',
      '@kinetick-labs/kh-speech-to-text-deepseek',
      '@kinetick-labs/kh-experimental-speech-to-text-sensevoice',
      '@kinetick-labs/kh-experimental-speech-to-text',
      '@kinetick-labs/kh-experimental-subagent-oar',
      '@kinetick-labs/kh-experimental-terminal-bundle',
      '@kinetick-labs/kh-terminal-panel',
      '@kinetick-labs/kh-text-to-speech-deepseek',
      '@kinetick-labs/kh-text-to-speech',
      '@kinetick-labs/kh-timeline',
      '@kinetick-labs/kh-tool-exec-host',
      '@kinetick-labs/kh-tool-ralph',
      '@kinetick-labs/kh-tool-session-query',
      '@kinetick-labs/kh-experimental-tool-subagent-oar',
      '@kinetick-labs/kh-tool-terminal',
      '@kinetick-labs/kh-experimental-tool-worktree',
      '@kinetick-labs/kh-experimental-translator',
      '@kinetick-labs/kh-experimental-voice-input-bundle',
      '@kinetick-labs/kh-webhook-github',
      '@kinetick-labs/kh-webhook',
      '@kinetick-labs/kh-experimental-webworker-packer',
      '@kinetick-labs/kh-experimental-webworker-runtime',
      '@kinetick-labs/kh-experimental-worktree',
    ])
  })

  it('excludes private applications from the publish set', () => {
    const root = mkdtempSync(join(tmpdir(), 'kh-release-private-'))
    roots.push(root)
    write(join(root, 'apps/public/package.json'), '{"name":"@kinetick-labs/kh-public","version":"0.0.1"}\n')
    write(join(root, 'apps/private/package.json'), '{"name":"@kinetick-labs/kh-private","version":"0.0.1","private":true}\n')

    expect(releaseFamily('kh').members(root).map(entry => entry.name)).toEqual(['@kinetick-labs/kh-public'])
  })

  it('publishes unlisted experimental packages while retaining private exclusions', () => {
    const root = mkdtempSync(join(tmpdir(), 'kh-release-experimental-'))
    roots.push(root)
    write(join(root, 'packages/experimental/prototype/package.json'), JSON.stringify({
      name: '@kinetick-labs/kh-experimental-prototype',
      version: '0.0.1',
      publishConfig: { access: 'public' },
    }))
    write(join(root, 'packages/experimental/inspector/package.json'), JSON.stringify({
      name: '@kinetick-labs/kh-experimental-inspector',
      version: '0.0.1',
      private: true,
    }))

    expect(releaseFamily('kh').members(root).map(entry => entry.name)).toEqual([
      '@kinetick-labs/kh-experimental-prototype',
    ])
  })

  it('bumps private kh workspaces without adding release tags', () => {
    const root = mkdtempSync(join(tmpdir(), 'kh-release-version-'))
    roots.push(root)
    write(join(root, 'package.json'), '{"version":"0.0.1"}\n')
    write(join(root, 'apps/desktop/package.json'), '{"version":"0.0.1","private":true}\n')
    write(join(root, 'packages/experimental/prototype/package.json'), '{"version":"0.0.1","private":true}\n')
    write(join(root, 'packages/core/unselected/package.json'), '{"version":"0.0.1"}\n')

    const kh = releaseFamily('kh')
    const published = member('packages/core/published', '@kinetick-labs/kh-published')
    const { planned } = planShared(kh, root, [published], '0.0.2')

    expect(planned.map(entry => ({ path: entry.manifestPath, tag: entry.tag }))).toEqual([
      { path: 'package.json', tag: undefined },
      { path: 'packages/core/published/package.json', tag: 'kh-v0.0.2' },
      { path: 'apps/desktop/package.json', tag: undefined },
      { path: 'packages/experimental/prototype/package.json', tag: undefined },
    ])
  })

  it.each(['0.0.2-alpha.1', '0.0.2-canary.1', '0.0.2-rc.1'])(
    'accepts the explicit kh prerelease version %s',
    (version) => {
      const root = mkdtempSync(join(tmpdir(), 'kh-release-prerelease-'))
      roots.push(root)
      write(join(root, 'package.json'), '{"version":"0.0.1"}\n')

      const kh = releaseFamily('kh')
      const published = member('packages/core/published', '@kinetick-labs/kh-published')
      const plan = planShared(kh, root, [published], version)

      expect(plan.version).toBe(version)
      expect(plan.planned[1]?.tag).toBe(`kh-v${version}`)
    },
  )

  it('names one tag for the whole kh family and one per vendored package', () => {
    const kh = releaseFamily('kh')
    const vendor = releaseFamily('vendor')
    const cli = member('apps/cli', '@kinetick-labs/kh')
    const cordis = { ...member('vendor/cordis', '@deepseek-ai/cordis'), version: '4.0.1' }

    expect(kh.tagFor(cli)).toBe('kh-v0.0.1')
    expect(vendor.tagFor(cordis)).toBe('vendor-cordis-v4.0.1')
    // The prefix is constructed, not recovered from a tag: a version with a
    // hyphen would defeat any suffix-stripping.
    expect(vendor.tagPrefixFor({ ...cordis, version: '4.0.0-rc.7' })).toBe('vendor-cordis-v')
    expect(vendor.tagFor({ ...cordis, version: '4.0.0-rc.7' })).toBe('vendor-cordis-v4.0.0-rc.7')
  })

  it('assigns alpha and canary dist-tags only to kh releases', () => {
    const kh = releaseFamily('kh')
    const vendor = releaseFamily('vendor')

    expect(kh.distTagForVersion('0.0.2-alpha.1')).toBe('alpha')
    expect(kh.distTagForVersion('0.0.2-canary.1')).toBe('canary')
    expect(kh.distTagForVersion('0.0.2-rc.1')).toBe('next')
    expect(kh.distTagForVersion('0.0.2')).toBeUndefined()
    expect(vendor.distTagForVersion('4.0.1-alpha.1')).toBe('next')
    expect(vendor.distTagForVersion('4.0.1-canary.1')).toBe('next')
  })

  it('rejects a family whose members disagree on the shared version', () => {
    const kh = releaseFamily('kh')
    const members = [member('apps/cli', '@kinetick-labs/kh'), { ...member('apps/web', '@kinetick-labs/kh-web-frontend'), version: '0.0.2' }]

    expect(() => { kh.verifyVersions(members) }).toThrow(/must share one version/)
    expect(() => { kh.verifyVersions([members[0]!]) }).not.toThrow()
  })

  it('accepts independent vendored versions and rejects an unpublishable one', () => {
    const vendor = releaseFamily('vendor')
    const members = [
      { ...member('vendor/cordis', '@deepseek-ai/cordis'), version: '4.0.1' },
      { ...member('vendor/cosmokit', '@deepseek-ai/cosmokit'), version: '1.8.2' },
    ]

    expect(() => { vendor.verifyVersions(members) }).not.toThrow()
    expect(() => { vendor.verifyVersions([{ ...members[0]!, version: 'latest' }]) }).toThrow(/unpublishable version/)
  })

  it('requires a current official client build only for kh artifacts', () => {
    const kh = releaseFamily('kh')
    const vendor = releaseFamily('vendor')
    const officialEnvironment = officialClientBuildEnvironment(resolve(import.meta.dirname, '../..'))
    vi.stubEnv('KH_CLIENT_COMMIT_HASH', officialEnvironment.KH_CLIENT_COMMIT_HASH)
    const official = buildFixture(officialEnvironment)
    const defaultBuild = buildFixture({})
    const missing = join(defaultBuild, 'missing')
    write(join(missing, 'package.json'), `${JSON.stringify({ version: officialEnvironment.KH_CLIENT_VERSION })}\n`)

    expect(() => { kh.verifyBuildArtifacts(official) }).not.toThrow()
    expect(() => { kh.verifyBuildArtifacts(defaultBuild) }).toThrow(/KH_CLIENT_TITLE/)
    expect(() => { kh.verifyBuildArtifacts(missing) }).toThrow(/record.*missing/)
    expect(() => { vendor.verifyBuildArtifacts(missing) }).not.toThrow()

    write(join(official, 'packages/client/example/lib/client.js'), 'module.exports = { changed: true }\n')
    expect(() => { kh.verifyBuildArtifacts(official) }).toThrow(/artifacts differ/)
  })

  it('publishes a dependency before its consumer, and orders ties by name', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/consumer', '@kinetick-labs/kh-consumer', { dependencies: { '@kinetick-labs/kh-library': 'workspace:^' } }),
      member('packages/a/library', '@kinetick-labs/kh-library'),
      member('packages/a/zebra', '@kinetick-labs/kh-zebra'),
    ]

    expect(kh.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@kinetick-labs/kh-library',
      '@kinetick-labs/kh-consumer',
      '@kinetick-labs/kh-zebra',
    ])
  })

  it('publishes on-demand catalog members before kh without adding installed dependencies', () => {
    const kh = member('apps/cli', '@kinetick-labs/kh')
    const providers = ON_DEMAND_BUNDLES.map(name => member(`packages/subagent/${name}`, name))
    const plan = releaseFamily('kh').publishOrder([kh, ...providers])
    expect(plan.order.map(entry => entry.name)).toEqual([...ON_DEMAND_BUNDLES.toSorted(), kh.name])
    expect(kh.manifest).toEqual({})
    expect(plan.droppedPeerEdges).toEqual([])
  })

  it('rejects an advertised provider missing from the public release family', () => {
    expect(() => releaseFamily('kh').publishOrder([member('apps/cli', '@kinetick-labs/kh')]))
      .toThrow('Official catalog prerequisite')
  })

  it('keeps catalog prerequisites ahead of a kh peer declaration', () => {
    const kh = member('apps/cli', '@kinetick-labs/kh')
    const providers = ON_DEMAND_BUNDLES.map(name => member(`packages/subagent/${name}`, name, {
      peerDependencies: { '@kinetick-labs/kh': 'workspace:*' },
    }))
    const plan = releaseFamily('kh').publishOrder([kh, ...providers])
    expect(plan.order.map(entry => entry.name)).toEqual([...ON_DEMAND_BUNDLES.toSorted(), kh.name])
    expect(plan.droppedPeerEdges).toEqual(ON_DEMAND_BUNDLES.toSorted().map(name => ({ consumer: name, peer: kh.name })))
  })

  it.each(['dependencies', 'optionalDependencies', 'peerDependencies'])(
    'requires exact packed KH %s while preserving external ranges', (section) => {
      const pkg = member('packages/example/provider', '@kinetick-labs/kh-provider')
      const family = releaseFamily('kh')
      const manifest = { name: pkg.name, version: pkg.version, [section]: { '@kinetick-labs/kh-tools': pkg.version, external: '^4.0.0' } }
      expect(() => { family.validatePackedManifest(pkg, manifest) }).not.toThrow()
      for (const range of ['workspace:*', '^0.0.1', '~0.0.1', '0.0.2', '*']) {
        expect(() => { family.validatePackedManifest(pkg, { ...manifest, [section]: { '@kinetick-labs/kh-tools': range } }) })
          .toThrow(`packed ${section}.@kinetick-labs/kh-tools must equal`)
      }
    },
  )

  it('checks packed identities and preserves independent vendor versions', () => {
    const pkg = member('vendor/example', '@deepseek-ai/example')
    const family = releaseFamily('vendor')
    expect(() => { family.validatePackedManifest(pkg, { name: pkg.name, version: pkg.version, dependencies: { '@kinetick-labs/kh-tools': '^4.0.0' } }) })
      .not.toThrow()
    expect(() => { family.validatePackedManifest(pkg, { name: '@deepseek-ai/other', version: pkg.version }) }).toThrow('packed identity')
    expect(() => { family.validatePackedManifest(pkg, { name: pkg.name, version: '0.0.2' }) }).toThrow('packed identity')
  })

  it('reports a runtime dependency cycle instead of emitting an arbitrary order', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/left', '@kinetick-labs/kh-left', { dependencies: { '@kinetick-labs/kh-right': 'workspace:^' } }),
      member('packages/a/right', '@kinetick-labs/kh-right', { dependencies: { '@kinetick-labs/kh-left': 'workspace:^' } }),
    ]

    expect(() => { kh.publishOrder(members) }).toThrow(/dependency cycle/)
  })

  it('publishes a peer before its consumer', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/consumer', '@kinetick-labs/kh-consumer', { peerDependencies: { '@kinetick-labs/kh-zebra': 'workspace:^' } }),
      member('packages/a/zebra', '@kinetick-labs/kh-zebra'),
    ]

    // Name order alone would place the consumer first; the peer edge moves it.
    expect(kh.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@kinetick-labs/kh-zebra',
      '@kinetick-labs/kh-consumer',
    ])
  })

  it('orders around a peer cycle rather than refusing to publish, and reports the edge it dropped', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/left', '@kinetick-labs/kh-left', { peerDependencies: { '@kinetick-labs/kh-right': 'workspace:^' } }),
      member('packages/a/right', '@kinetick-labs/kh-right', { peerDependencies: { '@kinetick-labs/kh-left': 'workspace:^' } }),
    ]

    // Sibling packages declare each other as peers, and npm treats an unmet peer
    // as a warning, so this pair has to publish rather than fail the release.
    const plan = kh.publishOrder(members)
    expect(plan.order.map(entry => entry.name)).toEqual([
      '@kinetick-labs/kh-right',
      '@kinetick-labs/kh-left',
    ])
    // One of the two edges has to give, and which one it is belongs in the log.
    expect(plan.droppedPeerEdges).toEqual([
      { consumer: '@kinetick-labs/kh-right', peer: '@kinetick-labs/kh-left' },
    ])
  })

  it('honours an install edge even when a peer cycle surrounds it', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/base', '@kinetick-labs/kh-base', { peerDependencies: { '@kinetick-labs/kh-consumer': 'workspace:^' } }),
      member('packages/a/consumer', '@kinetick-labs/kh-consumer', {
        dependencies: { '@kinetick-labs/kh-base': 'workspace:^' },
        peerDependencies: { '@kinetick-labs/kh-base': 'workspace:^' },
      }),
    ]

    // The install edge is absolute: base publishes first, and the peer edge that
    // would reverse it is the one dropped.
    const plan = kh.publishOrder(members)
    expect(plan.order.map(entry => entry.name)).toEqual([
      '@kinetick-labs/kh-base',
      '@kinetick-labs/kh-consumer',
    ])
    expect(plan.droppedPeerEdges).toEqual([
      { consumer: '@kinetick-labs/kh-base', peer: '@kinetick-labs/kh-consumer' },
    ])
  })

  it('refuses an order that would publish a consumer before a dependency it installs', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/alpha', '@kinetick-labs/kh-alpha', { peerDependencies: { '@kinetick-labs/kh-bravo': 'workspace:^' } }),
      member('packages/a/bravo', '@kinetick-labs/kh-bravo', { peerDependencies: { '@kinetick-labs/kh-charlie': 'workspace:^' } }),
      member('packages/a/charlie', '@kinetick-labs/kh-charlie', { dependencies: { '@kinetick-labs/kh-alpha': 'workspace:^' } }),
    ]

    // A cycle of two peer edges closed by one install edge: dropping a peer edge
    // would order this, and the traversal drops the install edge instead. That
    // order would publish charlie before the alpha it installs, so it is refused
    // here rather than published.
    expect(() => { kh.publishOrder(members) }).toThrow(/no publish order honours @deepseek-ai\/kh-charlie -> @deepseek-ai\/kh-alpha/)
  })

  it('ignores devDependencies when ordering', () => {
    const kh = releaseFamily('kh')
    const members = [
      member('packages/a/alpha', '@kinetick-labs/kh-alpha', { devDependencies: { '@kinetick-labs/kh-zebra': 'workspace:^' } }),
      member('packages/a/zebra', '@kinetick-labs/kh-zebra'),
    ]

    // A dev dependency is absent from the published package, so it must not move
    // the consumer behind it.
    expect(kh.publishOrder(members).order.map(entry => entry.name)).toEqual([
      '@kinetick-labs/kh-alpha',
      '@kinetick-labs/kh-zebra',
    ])
  })

  it('accepts the harness payload and keeps upstream payloads for vendored packages', () => {
    const kh = releaseFamily('kh')
    const vendor = releaseFamily('vendor')
    const harness = member('packages/a/library', '@kinetick-labs/kh-library')
    const vendored = member('vendor/cordis', '@deepseek-ai/cordis')

    expect(() => { kh.validatePayload(harness, ['package/lib/index.js', 'package/lib/index.js.map', 'package/src/index.ts']) }).not.toThrow()
    expect(() => { vendor.validatePayload(vendored, ['package/lib/index.js', 'package/src/index.ts']) }).not.toThrow()
    expect(() => { vendor.validatePayload(vendored, []) }).toThrow(/empty tarball/)
  })

  it('requires the installed package payload the build stages', () => {
    const kh = releaseFamily('kh')
    const installed = member('apps/cli', '@kinetick-labs/kh')

    expect(() => { kh.validatePayload(installed, ['package/lib/index.js', 'package/src/bin.ts']) })
      .toThrow(/@deepseek-ai\/kh packed no documentation/)
    expect(() => { kh.validatePayload(installed, ['package/lib/index.js', 'package/docs/guide.md', 'package/src/bin.ts']) })
      .toThrow(/@deepseek-ai\/kh packed no upgrade guide index/)
    const docs = ['package/docs/guide.md', 'package/docs/upgrade-guide/README.md']
    expect(() => { kh.validatePayload(installed, ['package/lib/index.js', ...docs]) })
      .toThrow(/@deepseek-ai\/kh packed no source/)
    expect(() => { kh.validatePayload(installed, ['package/lib/index.js', ...docs, 'package/src/bin.ts']) })
      .not.toThrow()
  })

  it('requires a staged documentation tree only for the family that publishes it', () => {
    expect(releaseFamily('kh').requiresStagedKhDocs).toBe(true)
    expect(releaseFamily('vendor').requiresStagedKhDocs).toBe(false)
  })

  it('drives the installed entry only for the family that publishes one', () => {
    expect(releaseFamily('kh').installedEntry).toEqual({ packageName: '@kinetick-labs/kh', binPath: 'lib/bin.js' })
    expect(releaseFamily('vendor').installedEntry).toBeUndefined()
  })

  it('rejects an unknown family identifier', () => {
    expect(() => { releaseFamily('native') }).toThrow(/unknown release family/)
  })
})

describe('vendored version baseline', () => {
  it('drops an upstream prerelease segment and increments the patch', () => {
    expect(nextVendorVersion('4.0.0-rc.7', undefined)).toBe('4.0.1')
    expect(nextVendorVersion('1.0.0-rc.5', undefined)).toBe('1.0.1')
    expect(nextVendorVersion('1.8.1', undefined)).toBe('1.8.2')
  })

  it('increments from the last published version when a re-sync restored a lower one', () => {
    // Upstream moved rc.7 -> rc.8 after this repository published 4.0.1;
    // incrementing the manifest alone would name 4.0.1 a second time.
    expect(nextVendorVersion('4.0.0-rc.8', '4.0.1')).toBe('4.0.2')
    expect(nextVendorVersion('4.1.0', '4.0.1')).toBe('4.1.1')
  })

  it('appends a rehearsal prerelease without consuming its release numbers', () => {
    // A rehearsal burns 4.0.1-rc.1 and leaves 4.0.1 free, so the stable release
    // that follows takes those same numbers instead of skipping to 4.0.2.
    expect(nextVendorVersion('4.0.0-rc.7', undefined, 'rc.1')).toBe('4.0.1-rc.1')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1-rc.1', 'rc.2')).toBe('4.0.1-rc.2')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1-rc.1')).toBe('4.0.1')
    expect(nextVendorVersion('4.0.0-rc.7', '4.0.1')).toBe('4.0.2')
  })

  it('reads every member at the last Cordis release tag, not at its own tags', () => {
    const root = mkdtempSync(join(tmpdir(), 'kh-release-vendor-'))
    roots.push(root)
    const git = (...args: string[]) => execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...args])
    const manifest = (directory: string, name: string, version: string) => {
      write(join(root, directory, 'package.json'), `${JSON.stringify({ name, version })}\n`)
    }
    git('init', '-q')
    manifest('vendor/cordis', '@deepseek-ai/cordis', '4.2.0-alpha.1')
    manifest('vendor/cosmokit', '@deepseek-ai/cosmokit', '1.10.0-alpha.1')
    git('add', '-A')
    git('commit', '-q', '-m', 'release')
    // Only the Cordis tag marks the release; cosmokit's own newest tag is older.
    git('tag', 'vendor-cordis-v4.2.0-alpha.1')
    git('tag', 'vendor-cosmokit-v1.8.6-alpha.2')
    manifest('vendor/im/core', '@deepseek-ai/cordis-plugin-im-core', '5.0.0-alpha.0')
    git('add', '-A')
    git('commit', '-q', '-m', 'add im')

    const members = releaseFamily('vendor').members(root)
    const planned = planPerPackage(releaseFamily('vendor'), root, members, 'alpha.2')

    expect(planned.map(entry => [entry.label, entry.to])).toEqual([
      ['vendor/cordis', '4.2.0-alpha.2'],
      ['vendor/cosmokit', '1.10.0-alpha.2'],
      ['vendor/im/core', '5.0.1-alpha.2'],
    ])
  })
})

describe('version precedence', () => {
  it('orders alpha, canary, and release-candidate versions by semver precedence', () => {
    expect(compareVersions('4.0.1-alpha.1', '4.0.1-canary.1')).toBeLessThan(0)
    expect(compareVersions('4.0.1-canary.1', '4.0.1-rc.1')).toBeLessThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1')).toBeLessThan(0)
  })

  it('ranks a release above the prerelease it follows', () => {
    // git --sort=v:refname disagrees, placing 4.0.1-rc.1 above 4.0.1, which is
    // why the newest published version is chosen here rather than by git.
    expect(compareVersions('4.0.1', '4.0.1-rc.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1')).toBeLessThan(0)
  })

  it('compares numeric prerelease fields numerically', () => {
    expect(compareVersions('4.0.1-rc.10', '4.0.1-rc.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.2', '4.0.1-rc.10')).toBeLessThan(0)
  })

  it('ranks a numeric field below an alphanumeric one, and a shorter list below a longer', () => {
    expect(compareVersions('4.0.1-1', '4.0.1-alpha')).toBeLessThan(0)
    expect(compareVersions('4.0.1-rc', '4.0.1-rc.1')).toBeLessThan(0)
    expect(compareVersions('4.0.2', '4.0.1')).toBeGreaterThan(0)
    expect(compareVersions('4.0.1-rc.1', '4.0.1-rc.1')).toBe(0)
  })
})

describe('payload change judgement', () => {
  const sourceShipping = member('vendor/cosmokit', '@deepseek-ai/cosmokit', {
    files: ['lib/index.js', 'lib/types/**/*.d.ts', 'src'],
  })
  const buildOutputOnly = member('vendor/cordis', '@deepseek-ai/cordis', {
    files: ['lib/index.js', 'lib/types/**/*.d.ts', 'bin.js'],
  })

  it('counts the manifest and the files npm always publishes', () => {
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/package.json')).toBe(true)
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/README.md')).toBe(true)
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/src/index.ts')).toBe(true)
  })

  it('counts build inputs for a package whose payload is build output', () => {
    // cordis publishes lib/ only, and lib/ is not tracked: without this, a real
    // source change reads as "nothing changed" and the next publish fails on a
    // version whose bytes moved.
    expect(reachesPayload(buildOutputOnly, 'vendor/cordis/src/context.ts')).toBe(true)
    expect(reachesPayload(buildOutputOnly, 'vendor/cordis/tsconfig.json')).toBe(true)
  })

  it('ignores paths no tarball carries', () => {
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/tests/unit.spec.ts')).toBe(false)
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/CHANGELOG.md')).toBe(false)
    // The README pattern is deliberately loose: over-reporting a change costs one
    // unnecessary patch bump, while under-reporting fails the next publish on a
    // version whose bytes moved.
    expect(reachesPayload(sourceShipping, 'vendor/cosmokit/README.i18n.yaml')).toBe(true)
    expect(reachesPayload(member('packages/a/library', '@kinetick-labs/kh-library', { files: ['lib/index.js'] }),
      'packages/a/library/tests/library.spec.ts')).toBe(false)
  })
})
