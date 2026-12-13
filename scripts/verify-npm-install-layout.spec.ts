import { describe, expect, it } from 'vitest'
import { resolveNpmPackageLock, type NpmPackageLock, type RegistryIndex } from './benchmark-npm-resolution.ts'
import {
  assertDualKhInstallLayout,
  assertRequiredPeerDeclared,
  assertResolutionWorkBudget,
  assertSingleExternalInstallation,
  buildDualKhRegistry,
  MAX_RESOLUTION_WORK_UNITS,
  withNewerExternalRelease,
} from './verify-npm-install-layout.ts'

function validLayout(): NpmPackageLock {
  return {
    lockfileVersion: 3,
    packages: {
      '': { dependencies: { '@kinetick-labs/kh': '0.2.0', 'kh-previous': 'npm:@kinetick-labs/kh@0.1.0' } },
      'node_modules/@deepseek-ai/cordis': { version: '4.0.1' },
      'node_modules/@kinetick-labs/kh': {
        version: '0.2.0',
        dependencies: { '@kinetick-labs/kh-child': '^0.2.0' },
        peerDependencies: { '@deepseek-ai/cordis': '^4.0.1' },
      },
      'node_modules/@kinetick-labs/kh-child': {
        version: '0.2.0',
        dependencies: { '@kinetick-labs/kh-leaf': '^0.2.0' },
      },
      'node_modules/@kinetick-labs/kh-leaf': { version: '0.2.0' },
      'node_modules/kh-previous': {
        name: '@kinetick-labs/kh',
        version: '0.1.0',
        dependencies: { '@kinetick-labs/kh-child': '^0.1.0' },
        peerDependencies: { '@deepseek-ai/cordis': '^4.0.1' },
      },
      'node_modules/kh-previous/node_modules/@kinetick-labs/kh-child': {
        version: '0.1.0',
        dependencies: { '@kinetick-labs/kh-leaf': '^0.1.0' },
      },
      'node_modules/kh-previous/node_modules/@kinetick-labs/kh-leaf': { version: '0.1.0' },
    },
  }
}

describe('npm install layout verifier', () => {
  it('creates two incompatible versions of every KH package', () => {
    const index: RegistryIndex = new Map([
      ['@kinetick-labs/kh', new Map([['0.1.1-rc.2', {
        name: '@kinetick-labs/kh',
        version: '0.1.1-rc.2',
        dependencies: { '@kinetick-labs/kh-child': '^0.1.1-rc.2' },
        peerDependencies: { '@deepseek-ai/cordis': '^4.0.1' },
      }]])],
      ['@kinetick-labs/kh-child', new Map([['0.1.1-rc.2', {
        name: '@kinetick-labs/kh-child',
        version: '0.1.1-rc.2',
      }]])],
      ['@deepseek-ai/cordis', new Map([['4.0.1', {
        name: '@deepseek-ai/cordis',
        version: '4.0.1',
      }]])],
    ])

    const dual = buildDualKhRegistry(index, '0.1.1-rc.2')

    expect([...dual.get('@kinetick-labs/kh')?.keys() ?? []]).toEqual(['0.1.0', '0.2.0'])
    expect(dual.get('@kinetick-labs/kh')?.get('0.1.0')).toMatchObject({
      version: '0.1.0',
      dependencies: { '@kinetick-labs/kh-child': '^0.1.0' },
      peerDependencies: { '@deepseek-ai/cordis': '^4.0.1' },
    })
    expect(dual.get('@kinetick-labs/kh')?.get('0.2.0')).toMatchObject({
      version: '0.2.0',
      dependencies: { '@kinetick-labs/kh-child': '^0.2.0' },
    })
    expect(dual.get('@deepseek-ai/cordis')).toBe(index.get('@deepseek-ai/cordis'))
  })

  it('accepts isolated KH releases with one shared Cordis installation', () => {
    expect(assertDualKhInstallLayout(validLayout())).toEqual({
      khPackagesPerVersion: 3,
      checkedKhEdges: 4,
    })
  })

  it.each([
    ['react', 'node_modules/react'],
    ['react-dom', 'node_modules/react-dom'],
    ['react', 'node_modules/kh-previous/node_modules/react'],
    ['react-dom', 'node_modules/kh-previous/node_modules/react-dom'],
  ])('rejects browser runtime %s installed at %s in the KH-only consumer', (name, path) => {
    const layout = validLayout()
    const packages = { ...layout.packages, [path]: { version: '18.3.1' } }
    expect(() => assertDualKhInstallLayout({ ...layout, packages })).toThrow(
      `${path}: ${name} is a browser build input`,
    )
  })

  it('rejects an internal edge that crosses release versions', () => {
    const layout = validLayout()
    const packages = { ...layout.packages }
    Reflect.deleteProperty(packages, 'node_modules/kh-previous/node_modules/@kinetick-labs/kh-leaf')

    expect(() => assertDualKhInstallLayout({ ...layout, packages })).toThrow(
      'node_modules/kh-previous/node_modules/@kinetick-labs/kh-child: dependencies '
      + '@kinetick-labs/kh-leaf resolves to node_modules/@kinetick-labs/kh-leaf@0.2.0, expected 0.1.0',
    )
  })

  it('rejects a second Cordis installation', () => {
    const layout = validLayout()
    const packages = {
      ...layout.packages,
      'node_modules/kh-previous/node_modules/@deepseek-ai/cordis': { version: '4.0.1' },
    }

    expect(() => assertDualKhInstallLayout({ ...layout, packages })).toThrow(
      'expected one shared @deepseek-ai/cordis',
    )
  })
})

/**
 * One KH release in which `kh-first` depends on a package that requires zod as a peer and `kh-second`
 * pins zod. npm processes `kh-first` before `kh-second`.
 */
function sharedZodRegistry(firstDeclaresZod: boolean): RegistryIndex {
  const manifest = (name: string, fields: object = {}) =>
    [name, new Map([['1.0.0', { name, version: '1.0.0', ...fields }]])] as const
  return new Map([
    manifest('@kinetick-labs/kh', {
      dependencies: { '@kinetick-labs/kh-first': '1.0.0', '@kinetick-labs/kh-second': '1.0.0' },
    }),
    manifest('@kinetick-labs/kh-first', {
      dependencies: { 'zod-peer-host': '1.0.0', ...(firstDeclaresZod ? { zod: '4.6.6' } : {}) },
    }),
    manifest('@kinetick-labs/kh-second', { dependencies: { zod: '4.6.6' } }),
    manifest('zod-peer-host', { peerDependencies: { zod: '^4.0.0' } }),
    ['zod', new Map([['4.6.6', { name: 'zod', version: '4.6.6' }]])],
  ])
}

describe('shared external package installation', () => {
  it('adds one release a minor above the newest indexed version', () => {
    const index: RegistryIndex = new Map([
      ['zod', new Map([
        ['4.6.6', { name: 'zod', version: '4.6.6', engines: { node: '>=20' } }],
        ['4.4.3', { name: 'zod', version: '4.4.3' }],
      ])],
      ['other', new Map([['1.0.0', { name: 'other', version: '1.0.0' }]])],
    ])

    const newer = withNewerExternalRelease(index, 'zod')

    expect([...newer.get('zod')?.keys() ?? []]).toEqual(['4.6.6', '4.4.3', '4.7.0'])
    expect(newer.get('zod')?.get('4.7.0')).toEqual({ name: 'zod', version: '4.7.0', engines: { node: '>=20' } })
    expect(newer.get('other')).toBe(index.get('other'))
    expect([...index.get('zod')?.keys() ?? []]).toEqual(['4.6.6', '4.4.3'])
  })

  it('rejects an index without the external package', () => {
    expect(() => withNewerExternalRelease(new Map(), 'zod')).toThrow('registry contains no release of zod')
  })

  it('rejects a KH package that leaves a required peer of its dependency undeclared', () => {
    expect(() => { assertRequiredPeerDeclared(sharedZodRegistry(false), 'zod') }).toThrow(
      'KH package(s) depend on a package that requires zod as a peer without declaring zod:\n'
      + '  - @kinetick-labs/kh-first: zod-peer-host@1.0.0 requires zod@^4.0.0\n',
    )
  })

  it('accepts a declared peer, an optional peer, and a dependency range no indexed version satisfies', () => {
    expect(() => { assertRequiredPeerDeclared(sharedZodRegistry(true), 'zod') }).not.toThrow()

    const index = new Map(sharedZodRegistry(false))
    index.set('zod-peer-host', new Map([['1.0.0', {
      name: 'zod-peer-host',
      version: '1.0.0',
      peerDependencies: { zod: '^4.0.0' },
      peerDependenciesMeta: { zod: { optional: true } },
    }]]))
    expect(() => { assertRequiredPeerDeclared(index, 'zod') }).not.toThrow()

    index.set('zod-peer-host', new Map([['2.0.0', {
      name: 'zod-peer-host',
      version: '2.0.0',
      peerDependencies: { zod: '^4.0.0' },
    }]]))
    expect(() => { assertRequiredPeerDeclared(index, 'zod') }).not.toThrow()
  })

  it('accepts one top-level installation', () => {
    expect(() => {
      assertSingleExternalInstallation({
        lockfileVersion: 3,
        packages: {
          '': { dependencies: { '@kinetick-labs/kh': '1.0.0' } },
          'node_modules/@kinetick-labs/kh': { version: '1.0.0', dependencies: { zod: '4.6.6' } },
          'node_modules/zod': { version: '4.6.6' },
        },
      }, 'zod')
    }).not.toThrow()
  })

  it('rejects private copies and names the hoisted release and their paths', () => {
    expect(() => {
      assertSingleExternalInstallation({
        lockfileVersion: 3,
        packages: {
          'node_modules/@kinetick-labs/kh-a': { version: '1.0.0' },
          'node_modules/@kinetick-labs/kh-a/node_modules/zod': { version: '4.6.6' },
          'node_modules/@kinetick-labs/kh-b/node_modules/zod': { version: '4.6.6' },
          'node_modules/zod': { version: '4.7.0' },
        },
      }, 'zod')
    }).toThrow(
      'expected one zod installation at node_modules/zod, got 3: node_modules/zod@4.7.0 and 2 other(s) such as '
      + 'node_modules/@kinetick-labs/kh-a/node_modules/zod, node_modules/@kinetick-labs/kh-b/node_modules/zod',
    )
  })

  it('rejects a layout whose only installation is a private copy', () => {
    expect(() => {
      assertSingleExternalInstallation({
        lockfileVersion: 3,
        packages: { 'node_modules/@kinetick-labs/kh-a/node_modules/zod': { version: '4.6.6' } },
      }, 'zod')
    }).toThrow('got 1: no node_modules/zod and 1 other(s)')
  })

  it('rejects the layout npm computes when a peer places the newer release first', async () => {
    const result = await resolveNpmPackageLock(
      withNewerExternalRelease(sharedZodRegistry(false), 'zod'),
      { '@kinetick-labs/kh': '1.0.0' },
      10_000,
    )

    expect(result.packageLock.packages['node_modules/zod']?.version).toBe('4.7.0')
    expect(() => { assertSingleExternalInstallation(result.packageLock, 'zod') }).toThrow(
      'node_modules/zod@4.7.0 and 1 other(s) such as node_modules/@kinetick-labs/kh-second/node_modules/zod',
    )
  })

  it('accepts the layout npm computes once the package with the peer pins the same version', async () => {
    const result = await resolveNpmPackageLock(
      withNewerExternalRelease(sharedZodRegistry(true), 'zod'),
      { '@kinetick-labs/kh': '1.0.0' },
      10_000,
    )

    expect(result.packageLock.packages['node_modules/zod']?.version).toBe('4.6.6')
    expect(() => { assertSingleExternalInstallation(result.packageLock, 'zod') }).not.toThrow()
  })
})

describe('resolution work budget', () => {
  it.each([
    [277, 2524, 699_148],
    [316, 2780, 878_480],
    [316, 2786, 880_376],
    [317, 2786, 883_162],
    [320, 2836, 907_520],
    [340, 3320, 1_128_800],
    [341, 3332, 1_136_212],
    [377, 3740, 1_409_980],
    [377, 3744, 1_411_488],
  ])('accepts the measured dual-release graph with %i packages and %i edges', (packages, edges, units) => {
    expect(assertResolutionWorkBudget({ khPackagesPerVersion: packages, checkedKhEdges: edges }))
      .toBe(units)
  })

  it('accepts the measured Office install graph', () => {
    expect(assertResolutionWorkBudget({ khPackagesPerVersion: 317, checkedKhEdges: 2800 }))
      .toBe(887_600)
  })

  it('accepts a graph exactly at the budget and rejects one internal edge above it', () => {
    const packages = 377
    const edgesAtBudget = Math.floor(MAX_RESOLUTION_WORK_UNITS / packages)

    expect(packages * edgesAtBudget).toBe(MAX_RESOLUTION_WORK_UNITS)
    expect(assertResolutionWorkBudget({ khPackagesPerVersion: packages, checkedKhEdges: edgesAtBudget }))
      .toBe(MAX_RESOLUTION_WORK_UNITS)
    expect(() => assertResolutionWorkBudget({
      khPackagesPerVersion: packages,
      checkedKhEdges: edgesAtBudget + 1,
    })).toThrow(`= ${String(MAX_RESOLUTION_WORK_UNITS + packages)} unit(s), budget ${String(MAX_RESOLUTION_WORK_UNITS)} unit(s)`)
  })

  it('accepts the headroom and rejects a runaway graph with its own measured counts', () => {
    expect(assertResolutionWorkBudget({ khPackagesPerVersion: 400, checkedKhEdges: 4400 }))
      .toBe(1_760_000)
    expect(() => assertResolutionWorkBudget({ khPackagesPerVersion: 420, checkedKhEdges: 4300 }))
      .toThrow(`420 package(s) per release x 4300 internal edge(s) = 1806000 unit(s), budget ${String(MAX_RESOLUTION_WORK_UNITS)} unit(s)`)
  })
})
