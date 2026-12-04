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
  if (snapshot.hosts.length === 0) {
    return [{ id: HOSTS_MENU_EMPTY_ID, label: options.messages.hostsMenuEmpty, enabled: false }]
  }
  // Partition instead of sorting: the registry's own order survives inside each group, and the
  // machine the user is sitting at is always the first row.
  const rows = [
    ...snapshot.hosts.filter(status => status.kind === 'local'),
    ...snapshot.hosts.filter(status => status.kind === 'remote'),
  ]
  return rows.map(status => ({
    id: `${HOST_MENU_ITEM_PREFIX}${status.id}`,
    type: 'radio',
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
