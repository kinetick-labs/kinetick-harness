import { describe, expect, it, vi } from 'vitest'
import type { MenuItemConstructorOptions } from 'electron'
import type { DesktopHostStatus, DesktopHostsSnapshot } from '../src/ipc.ts'
import { en } from '../src/locale.ts'
import {
  HOSTS_MENU_EMPTY_ID, HOSTS_MENU_ID, HOST_MENU_ITEM_PREFIX,
  desktopHostStateLabel, desktopHostsMenu, desktopHostsMenuItems,
} from '../src/hosts/hosts-menu.ts'

const local: DesktopHostStatus = { id: 'local', kind: 'local', label: 'This Mac', state: 'ready' }
const spark: DesktopHostStatus = { id: 'spark', kind: 'remote', label: 'Spark', state: 'ready' }
const studio: DesktopHostStatus = { id: 'studio', kind: 'remote', label: 'Studio', state: 'unavailable', reason: 'unreachable' }
const dormant: DesktopHostStatus = { id: 'dormant', kind: 'remote', label: 'Dormant', state: 'pending' }

/**
 * Build a snapshot around the given Hosts.
 * @param hosts - Rows in registry order.
 * @param activeHostId - Host the shell proxies to, or null before startup.
 * @returns The snapshot the shell would publish.
 */
function snapshot(hosts: readonly DesktopHostStatus[], activeHostId: string | null = null): DesktopHostsSnapshot {
  return { activeHostId, hosts, rejected: [] }
}

/**
 * Read the rows of a built section without trusting Electron's `Menu` alternative.
 * @param section - Item returned by {@link desktopHostsMenu}.
 * @returns The plain submenu array the builder produced.
 */
function rowsOf(section: MenuItemConstructorOptions): MenuItemConstructorOptions[] {
  const { submenu } = section
  if (!Array.isArray(submenu)) throw new Error('Hosts section must build a plain submenu array')
  return submenu
}

describe('desktop hosts menu', () => {
  it('labels the section from the desktop locale', () => {
    const section = desktopHostsMenu(snapshot([local]), { messages: en, switchTo: vi.fn() })
    expect(section.id).toBe(HOSTS_MENU_ID)
    expect(section.label).toBe(en.hostsMenu)
    expect(section.type).toBeUndefined()
  })

  it('lists the local Host first and keeps registry order inside each group', () => {
    const rows = rowsOf(desktopHostsMenu(snapshot([spark, studio, local, dormant]), { messages: en, switchTo: vi.fn() }))
    expect(rows.map(row => row.id)).toEqual([
      `${HOST_MENU_ITEM_PREFIX}local`,
      `${HOST_MENU_ITEM_PREFIX}spark`,
      `${HOST_MENU_ITEM_PREFIX}studio`,
      `${HOST_MENU_ITEM_PREFIX}dormant`,
    ])
  })

  it('appends each Host state to its label through the locale dictionary', () => {
    const rows = rowsOf(desktopHostsMenu(snapshot([local, spark, studio, dormant]), { messages: en, switchTo: vi.fn() }))
    expect(rows.map(row => row.label)).toEqual([
      `This Mac — ${en.hostsStateReady}`,
      `Spark — ${en.hostsStateReady}`,
      `Studio — ${en.hostsStateUnreachable}`,
      `Dormant — ${en.hostsStatePending}`,
    ])
  })

  it('checks only the active Host and disables every Host without a session', () => {
    const rows = rowsOf(desktopHostsMenu(snapshot([local, spark, studio, dormant], 'spark'), { messages: en, switchTo: vi.fn() }))
    expect(rows.map(row => [row.type, row.checked, row.enabled])).toEqual([
      ['radio', false, true],
      ['radio', true, true],
      ['radio', false, false],
      ['radio', false, false],
    ])
  })

  it('switches to the Host the clicked row names', () => {
    const switchTo = vi.fn()
    const rows = rowsOf(desktopHostsMenu(snapshot([local, spark], 'local'), { messages: en, switchTo }))
    ;(rows[1]!.click as () => void)()
    ;(rows[0]!.click as () => void)()
    expect(switchTo.mock.calls).toEqual([['spark'], ['local']])
  })

  it('shows one disabled placeholder before any Host is registered', () => {
    expect(desktopHostsMenuItems(snapshot([]), { messages: en, switchTo: vi.fn() })).toEqual([
      { id: HOSTS_MENU_EMPTY_ID, label: en.hostsMenuEmpty, enabled: false },
    ])
  })
})

describe('desktop host state labels', () => {
  it.each([
    ['ready', { state: 'ready' } as const, en.hostsStateReady],
    ['pending', { state: 'pending' } as const, en.hostsStatePending],
    ['unreachable', { state: 'unavailable', reason: 'unreachable' } as const, en.hostsStateUnreachable],
    ['authentication', { state: 'unavailable', reason: 'authentication' } as const, en.hostsStateAuthentication],
    ['refused', { state: 'unavailable', reason: 'refused' } as const, en.hostsStateRefused],
    ['not-spawned', { state: 'unavailable', reason: 'not-spawned' } as const, en.hostsStateNotSpawned],
    ['missing reason', { state: 'unavailable' } as const, en.hostsStateUnavailable],
  ])('names the %s state', (_name, status, expected) => {
    expect(desktopHostStateLabel({ id: 'host', kind: 'remote', label: 'Host', ...status }, en)).toBe(expected)
  })
})
