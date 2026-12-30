import { describe, expect, it, vi } from 'vitest'
import type { MenuItemConstructorOptions } from 'electron'
import type { DesktopHostStatus, DesktopHostsSnapshot } from '../src/ipc.ts'
import type { DesktopHostsMenuOptions } from '../src/hosts/hosts-menu.ts'
import { en } from '../src/locale.ts'
import { HOSTS_MENU_ADD_ID, HOSTS_MENU_EDIT_EMPTY_ID, HOSTS_MENU_EDIT_ID, HOSTS_MENU_EMPTY_ID, HOSTS_MENU_ID, HOSTS_MENU_REMOVE_EMPTY_ID, HOSTS_MENU_REMOVE_ID, HOST_MENU_EDIT_ITEM_PREFIX, HOST_MENU_ITEM_PREFIX, HOST_MENU_REMOVE_ITEM_PREFIX, desktopHostStateLabel, desktopHostsMenu, desktopHostsMenuItems } from '../src/hosts/hosts-menu.ts'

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

/**
 * Read only the radio rows, skipping the Add and Remove management rows.
 * @param section - Item returned by {@link desktopHostsMenu}.
 * @returns The Host rows in menu order.
 */
function hostRowsOf(section: MenuItemConstructorOptions): MenuItemConstructorOptions[] {
  return rowsOf(section).filter(row => row.type === 'radio')
}

/** @returns The Add Host row of a built section. */
function addRowOf(section: MenuItemConstructorOptions): MenuItemConstructorOptions {
  const row = rowsOf(section).find(candidate => candidate.id === HOSTS_MENU_ADD_ID)
  if (row === undefined) throw new Error('Hosts section must offer Add Host')
  return row
}

/** @returns The Remove Host submenu of a built section. */
function removeRowsOf(section: MenuItemConstructorOptions): MenuItemConstructorOptions[] {
  const row = rowsOf(section).find(candidate => candidate.id === HOSTS_MENU_REMOVE_ID)
  if (row === undefined || !Array.isArray(row.submenu)) throw new Error('Hosts section must offer Remove Host')
  return row.submenu
}

/** @returns The Edit Host submenu of a built section. */
function editRowsOf(section: MenuItemConstructorOptions): MenuItemConstructorOptions[] {
  const row = rowsOf(section).find(candidate => candidate.id === HOSTS_MENU_EDIT_ID)
  if (row === undefined || !Array.isArray(row.submenu)) throw new Error('Hosts section must offer Edit Host')
  return row.submenu
}

/** Callbacks a menu test can replace. */
type MenuCallbacks = Pick<DesktopHostsMenuOptions, 'switchTo' | 'addHost' | 'editHost' | 'removeHost'>

/** Build menu options with callbacks a test can inspect. */
function options(overrides: Partial<MenuCallbacks> = {}): DesktopHostsMenuOptions {
  return { messages: en, switchTo: vi.fn(), addHost: vi.fn(), editHost: vi.fn(), removeHost: vi.fn(), ...overrides }
}

describe('desktop hosts menu', () => {
  it('labels the section from the desktop locale', () => {
    const section = desktopHostsMenu(snapshot([local]), options())
    expect(section.id).toBe(HOSTS_MENU_ID)
    expect(section.label).toBe(en.hostsMenu)
    expect(section.type).toBeUndefined()
  })

  it('lists the local Host first and keeps registry order inside each group', () => {
    const rows = hostRowsOf(desktopHostsMenu(snapshot([spark, studio, local, dormant]), options()))
    expect(rows.map(row => row.id)).toEqual([
      `${HOST_MENU_ITEM_PREFIX}local`,
      `${HOST_MENU_ITEM_PREFIX}spark`,
      `${HOST_MENU_ITEM_PREFIX}studio`,
      `${HOST_MENU_ITEM_PREFIX}dormant`,
    ])
  })

  it('appends each Host state to its label through the locale dictionary', () => {
    const rows = hostRowsOf(desktopHostsMenu(snapshot([local, spark, studio, dormant]), options()))
    expect(rows.map(row => row.label)).toEqual([
      `This Mac — ${en.hostsStateReady}`,
      `Spark — ${en.hostsStateReady}`,
      `Studio — ${en.hostsStateUnreachable}`,
      `Dormant — ${en.hostsStatePending}`,
    ])
  })

  it('checks only the active Host and disables every Host without a session', () => {
    const rows = hostRowsOf(desktopHostsMenu(snapshot([local, spark, studio, dormant], 'spark'), options()))
    expect(rows.map(row => [row.type, row.checked, row.enabled])).toEqual([
      ['radio', false, true],
      ['radio', true, true],
      ['radio', false, false],
      ['radio', false, false],
    ])
  })

  it('switches to the Host the clicked row names', () => {
    const switchTo = vi.fn()
    const rows = hostRowsOf(desktopHostsMenu(snapshot([local, spark], 'local'), options({ switchTo })))
    ;(rows[1]!.click as () => void)()
    ;(rows[0]!.click as () => void)()
    expect(switchTo.mock.calls).toEqual([['spark'], ['local']])
  })

  it('shows one disabled placeholder before any Host is registered', () => {
    const rows = desktopHostsMenuItems(snapshot([]), options())
    expect(rows[0]).toEqual({ id: HOSTS_MENU_EMPTY_ID, label: en.hostsMenuEmpty, enabled: false })
    expect(hostRowsOf(desktopHostsMenu(snapshot([]), options()))).toEqual([])
  })

  it('keeps Add Host available even when the registry is empty', () => {
    const addHost = vi.fn()
    const section = desktopHostsMenu(snapshot([]), options({ addHost }))
    const row = addRowOf(section)
    expect(row.label).toBe(en.hostsMenuAdd)
    expect(row.id).toBe(HOSTS_MENU_ADD_ID)
    ;(row.click as () => void)()
    expect(addHost).toHaveBeenCalledTimes(1)
  })

  it('offers editing for every remote Host, including the active and unavailable ones', () => {
    const editHost = vi.fn()
    const section = desktopHostsMenu(snapshot([local, spark, studio], 'spark'), options({ editHost }))
    expect(editRowsOf(section).map(row => row.id)).toEqual([
      `${HOST_MENU_EDIT_ITEM_PREFIX}spark`,
      `${HOST_MENU_EDIT_ITEM_PREFIX}studio`,
    ])
    expect(editRowsOf(section).map(row => row.label)).toEqual(['Edit Spark…', 'Edit Studio…'])
    ;(editRowsOf(section)[1]!.click as () => void)()
    expect(editHost).toHaveBeenCalledWith('studio')
  })

  it('shows a disabled row when there is no remote Host to edit', () => {
    const section = desktopHostsMenu(snapshot([local], 'local'), options())
    expect(editRowsOf(section)).toEqual([
      { id: HOSTS_MENU_EDIT_EMPTY_ID, label: en.hostsMenuEditEmpty, enabled: false },
    ])
    expect(editRowsOf(section)[0]!.click).toBeUndefined()
  })

  it('offers removal only for remote Hosts that are not active', () => {
    const removeHost = vi.fn()
    const section = desktopHostsMenu(snapshot([local, spark, studio], 'spark'), options({ removeHost }))
    expect(removeRowsOf(section).map(row => row.id)).toEqual([
      `${HOST_MENU_REMOVE_ITEM_PREFIX}studio`,
    ])
    expect(removeRowsOf(section).map(row => row.label)).toEqual(['Remove Studio…'])
    ;(removeRowsOf(section)[0]!.click as () => void)()
    expect(removeHost).toHaveBeenCalledWith('studio')
  })

  it('shows a disabled row when every Host must be kept', () => {
    const section = desktopHostsMenu(snapshot([local], 'local'), options())
    expect(removeRowsOf(section)).toEqual([
      { id: HOSTS_MENU_REMOVE_EMPTY_ID, label: en.hostsMenuRemoveEmpty, enabled: false },
    ])
    expect(removeRowsOf(section)[0]!.click).toBeUndefined()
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
