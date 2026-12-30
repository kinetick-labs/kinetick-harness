/**
 * Pure construction of the native Hosts menu from the shell's last Hosts snapshot. Menu building
 * needs Electron, so the template lives here: `main.ts` supplies the snapshot and the switch
 * callback, and a spec can assert the rows without a running application.
 */

import type { MenuItemConstructorOptions } from 'electron'
import type { DesktopHostStatus, DesktopHostsSnapshot, DesktopHostUnavailableReason } from '../ipc.ts'
import { formatDesktopMessage, type DesktopMessages } from '../locale.ts'

/** Id of the top-level Hosts menu, following the `kh-` prefix of other shell-owned items. */
export const HOSTS_MENU_ID = 'kh-hosts'

/** Id of the disabled row shown before any Host is registered. */
export const HOSTS_MENU_EMPTY_ID = 'kh-hosts-empty'

/** Prefix of each Host's radio item id; the registry id follows it unchanged. */
export const HOST_MENU_ITEM_PREFIX = 'kh-host-'

/** Id of the row that opens the native Add Host form. */
export const HOSTS_MENU_ADD_ID = 'kh-hosts-add'

/** Id of the submenu listing Hosts that may be edited. */
export const HOSTS_MENU_EDIT_ID = 'kh-hosts-edit'

/** Prefix of each editable Host's row id. */
export const HOST_MENU_EDIT_ITEM_PREFIX = 'kh-host-edit-'

/** Id of the disabled row shown when every registered Host is the spawned one. */
export const HOSTS_MENU_EDIT_EMPTY_ID = 'kh-hosts-edit-empty'

/** Id of the submenu listing Hosts that may be removed. */
export const HOSTS_MENU_REMOVE_ID = 'kh-hosts-remove'

/** Prefix of each removable Host's row id. */
export const HOST_MENU_REMOVE_ITEM_PREFIX = 'kh-host-remove-'

/** Id of the disabled row shown when every registered Host must be kept. */
export const HOSTS_MENU_REMOVE_EMPTY_ID = 'kh-hosts-remove-empty'

/**
 * Locale keys naming why a Host cannot be switched to. Typing this as a complete record makes a
 * new unavailable reason a type error here instead of an unlabeled menu row.
 */
const UNAVAILABLE_LABELS: Record<DesktopHostUnavailableReason, keyof DesktopMessages> = {
  unreachable: 'hostsStateUnreachable',
  authentication: 'hostsStateAuthentication',
  refused: 'hostsStateRefused',
  'not-spawned': 'hostsStateNotSpawned',
}

/** Inputs the Hosts section needs from the shell. */
export interface DesktopHostsMenuOptions {
  /** Locale dictionary every row label is drawn from. */
  readonly messages: DesktopMessages
  /**
   * Make a Host active. The shell reports failures itself, so the row stays a plain callback.
   * @param hostId - Registry id of the Host the user picked.
   */
  readonly switchTo: (hostId: string) => void
  /** Open the native Add Host form. */
  readonly addHost: () => void
  /**
   * Open the native Edit Host form for one stored remote Host.
   * @param hostId - Registry id of the Host the user picked.
   */
  readonly editHost: (hostId: string) => void
  /**
   * Ask the shell to confirm and remove a Host.
   * @param hostId - Registry id of the Host the user picked.
   */
  readonly removeHost: (hostId: string) => void
}

/**
 * Localize the probe state the menu shows beside a Host's label.
 * @param status - Host as the shell last probed it.
 * @param messages - Locale dictionary supplying the wording.
 * @returns The state text; a snapshot that omits its reason still reads as unavailable.
 */
export function desktopHostStateLabel(status: DesktopHostStatus, messages: DesktopMessages): string {
  if (status.state === 'ready') return messages.hostsStateReady
  if (status.state === 'pending') return messages.hostsStatePending
  return status.reason === undefined ? messages.hostsStateUnavailable : messages[UNAVAILABLE_LABELS[status.reason]]
}

/**
 * Build the rows of the Hosts menu.
 * @param snapshot - Hosts and active id the shell last published.
 * @param options - Locale dictionary and the callback that switches the active Host.
 * @returns One radio row per Host, the local Host first; a Host without a session is disabled.
 */
export function desktopHostsMenuItems(
  snapshot: DesktopHostsSnapshot,
  options: DesktopHostsMenuOptions,
): MenuItemConstructorOptions[] {
  // Partition instead of sorting: the registry's own order survives inside each group, and the
  // machine the user is sitting at is always the first row.
  const rows = [
    ...snapshot.hosts.filter(status => status.kind === 'local'),
    ...snapshot.hosts.filter(status => status.kind === 'remote'),
  ]
  const hostRows: MenuItemConstructorOptions[] = rows.length === 0
    ? [{ id: HOSTS_MENU_EMPTY_ID, label: options.messages.hostsMenuEmpty, enabled: false }]
    : rows.map(status => ({
      id: `${HOST_MENU_ITEM_PREFIX}${status.id}`,
      type: 'radio' as const,
      label: formatDesktopMessage(options.messages.hostsMenuHost, {
        host: status.label,
        state: desktopHostStateLabel(status, options.messages),
      }),
      checked: snapshot.activeHostId === status.id,
      // Radio items of one consecutive group are mutually exclusive; a Host the shell cannot proxy
      // to would only bounce back with a switch error, so it is not selectable at all.
      enabled: status.state === 'ready',
      click: () => { options.switchTo(status.id) },
    }))
  // Every remote Host is editable, including the Active Host: saving re-attaches it and a failed
  // attach falls back to the spawned Host.
  const editRows: MenuItemConstructorOptions[] = snapshot.hosts
    .filter(status => status.kind === 'remote')
    .map(status => ({
      id: `${HOST_MENU_EDIT_ITEM_PREFIX}${status.id}`,
      label: formatDesktopMessage(options.messages.hostsMenuEditHost, { host: status.label }),
      click: () => { options.editHost(status.id) },
    }))
  // The Active Host is never offered: removing the origin the window is browsing would strand it.
  const removeRows: MenuItemConstructorOptions[] = snapshot.hosts
    .filter(status => status.kind === 'remote' && status.id !== snapshot.activeHostId)
    .map(status => ({
      id: `${HOST_MENU_REMOVE_ITEM_PREFIX}${status.id}`,
      label: formatDesktopMessage(options.messages.hostsMenuRemoveHost, { host: status.label }),
      click: () => { options.removeHost(status.id) },
    }))
  return [
    ...hostRows,
    { type: 'separator' },
    {
      id: HOSTS_MENU_ADD_ID,
      label: options.messages.hostsMenuAdd,
      click: () => { options.addHost() },
    },
    {
      id: HOSTS_MENU_EDIT_ID,
      label: options.messages.hostsMenuEdit,
      submenu: editRows.length === 0
        ? [{ id: HOSTS_MENU_EDIT_EMPTY_ID, label: options.messages.hostsMenuEditEmpty, enabled: false }]
        : editRows,
    },
    {
      id: HOSTS_MENU_REMOVE_ID,
      label: options.messages.hostsMenuRemove,
      submenu: removeRows.length === 0
        ? [{ id: HOSTS_MENU_REMOVE_EMPTY_ID, label: options.messages.hostsMenuRemoveEmpty, enabled: false }]
        : removeRows,
    },
  ]
}

/**
 * Build the native Hosts menu section.
 * @param snapshot - Hosts and active id the shell last published.
 * @param options - Locale dictionary and the callback that switches the active Host.
 * @returns The top-level menu whose submenu is {@link desktopHostsMenuItems}.
 */
export function desktopHostsMenu(
  snapshot: DesktopHostsSnapshot,
  options: DesktopHostsMenuOptions,
): MenuItemConstructorOptions {
  return {
    id: HOSTS_MENU_ID,
    label: options.messages.hostsMenu,
    submenu: desktopHostsMenuItems(snapshot, options),
  }
}
