// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { DESKTOP_IPC, type DesktopHostsSnapshot } from '../src/ipc.ts'
import { createDesktopHostsApi } from '../src/preload-hosts.ts'

const electron = vi.hoisted(() => ({ ipcRenderer: { invoke: vi.fn() } }))
vi.mock('electron', () => electron)

const SNAPSHOT: DesktopHostsSnapshot = {
  activeHostId: 'local',
  hosts: [{ id: 'local', kind: 'local', label: 'This Mac', state: 'ready' }],
  rejected: [],
}

afterEach(() => { vi.clearAllMocks() })

it('reads the Host list through the one Hosts channel', async () => {
  electron.ipcRenderer.invoke.mockResolvedValue(SNAPSHOT)
  const api = createDesktopHostsApi()
  await expect(api.list()).resolves.toBe(SNAPSHOT)
  expect(electron.ipcRenderer.invoke).toHaveBeenCalledExactlyOnceWith(DESKTOP_IPC.hosts, { operation: 'list' })
})

it('reads the active Host as a whole snapshot', async () => {
  electron.ipcRenderer.invoke.mockResolvedValue(SNAPSHOT)
  const api = createDesktopHostsApi()
  await expect(api.active()).resolves.toBe(SNAPSHOT)
  expect(electron.ipcRenderer.invoke).toHaveBeenCalledExactlyOnceWith(DESKTOP_IPC.hosts, { operation: 'active' })
})

it('switches by Host id and forwards the rejection unchanged', async () => {
  electron.ipcRenderer.invoke.mockResolvedValueOnce(SNAPSHOT)
  const api = createDesktopHostsApi()
  await expect(api.switch('spark')).resolves.toBe(SNAPSHOT)
  expect(electron.ipcRenderer.invoke).toHaveBeenCalledExactlyOnceWith(DESKTOP_IPC.hosts, { operation: 'switch', hostId: 'spark' })
  const refusal = new Error('desktop hosts registry does not know host spark')
  electron.ipcRenderer.invoke.mockRejectedValueOnce(refusal)
  await expect(api.switch('spark')).rejects.toBe(refusal)
})
