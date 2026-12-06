/** Host registry reads and switching for the product document; one channel, one snapshot shape. */

import { ipcRenderer } from 'electron'
import { DESKTOP_IPC, type DesktopHostsApi, type DesktopHostsRequest, type DesktopHostsSnapshot } from './ipc.ts'

/**
 * @returns Hosts operations that expose neither IPC nor Electron objects to the page.
 */
export function createDesktopHostsApi(): DesktopHostsApi {
  const dispatch = (request: DesktopHostsRequest): Promise<DesktopHostsSnapshot> =>
    ipcRenderer.invoke(DESKTOP_IPC.hosts, request) as Promise<DesktopHostsSnapshot>
  return {
    list: () => dispatch({ operation: 'list' }),
    active: () => dispatch({ operation: 'active' }),
    switch: hostId => dispatch({ operation: 'switch', hostId }),
  }
}
