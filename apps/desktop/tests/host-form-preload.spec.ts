// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { DESKTOP_IPC, encodeHostFormLaunch } from '../src/ipc.ts'

const electron = vi.hoisted(() => ({
  contextBridge: { exposeInMainWorld: vi.fn() },
  ipcRenderer: { invoke: vi.fn() },
}))
vi.mock('electron', () => electron)

process.argv.push('--kh-host-form-locale=en')
await import('../src/preload-host-form.ts')
process.argv.pop()

/** The one API the isolated document receives. */
function exposed(): {
  locale: { id: string; messages: Record<string, string> }
  mode: 'add' | 'edit'
  initial: { label: string; origin: string; allowPlainHttp: boolean } | null
  submit: (values: { label: string; origin: string; token: string; allowPlainHttp: boolean }) => Promise<unknown>
  close: () => Promise<void>
} {
  const [name, api] = electron.contextBridge.exposeInMainWorld.mock.calls[0] as [string, ReturnType<typeof exposed>]
  expect(name).toBe('khHostForm')
  return api
}

it('exposes locale copy without Electron or IPC objects', () => {
  const api = exposed()
  expect(api.locale.id).toBe('en')
  expect(api.locale.messages.hostFormTitle).toBe('Add Host')
  expect(api.mode).toBe('add')
  expect(api.initial).toBeNull()
  expect(Object.keys(api).sort()).toEqual(['close', 'initial', 'locale', 'mode', 'submit'])
})

it('exposes edit launch values without any stored token', async () => {
  vi.resetModules()
  electron.contextBridge.exposeInMainWorld.mockClear()
  process.argv.push('--kh-host-form-locale=en', encodeHostFormLaunch({
    mode: 'edit',
    initial: { label: 'Spark', origin: 'http://100.101.50.16:3080', allowPlainHttp: true },
  }))
  try {
    await import('../src/preload-host-form.ts')
  } finally {
    process.argv.pop()
    process.argv.pop()
  }
  const api = exposed()
  expect(api.mode).toBe('edit')
  expect(api.initial).toEqual({ label: 'Spark', origin: 'http://100.101.50.16:3080', allowPlainHttp: true })
})

it('submits through the one form channel', async () => {
  electron.ipcRenderer.invoke.mockResolvedValue({ ok: true })
  const values = { label: 'Spark', origin: 'https://spark.lab.ts.net', token: 'tok', allowPlainHttp: false }
  await expect(exposed().submit(values)).resolves.toEqual({ ok: true })
  expect(electron.ipcRenderer.invoke).toHaveBeenCalledExactlyOnceWith(DESKTOP_IPC.hostForm, values)
})

it('asks the shell to close the form', async () => {
  const close = vi.fn(async () => undefined)
  electron.ipcRenderer.invoke.mockImplementation(close)
  await exposed().close()
  expect(close).toHaveBeenCalledExactlyOnceWith(DESKTOP_IPC.hostFormClose)
})

it('refuses malformed launch options', async () => {
  vi.resetModules()
  process.argv.push('--kh-host-form-locale=en', '--kh-host-form-options=not-json')
  try {
    await expect(import('../src/preload-host-form.ts')).rejects.toThrow('desktop host form: invalid launch options')
  } finally {
    process.argv.pop()
    process.argv.pop()
  }
})

it('refuses to expose a form without a locale', async () => {
  vi.resetModules()
  await expect(import('../src/preload-host-form.ts')).rejects.toThrow('desktop host form: missing window locale')
})
