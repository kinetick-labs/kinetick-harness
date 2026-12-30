import { afterEach, describe, expect, it, vi } from 'vitest'
import { DESKTOP_IPC, encodeHostFormLaunch, type HostFormLaunch, type HostFormValues } from '../src/ipc.ts'
import { en, type DesktopLocale } from '../src/locale.ts'
import { DesktopHostAddError, DesktopHostEditError } from '../src/hosts/desktop-hosts.ts'
import { HostSecretsError } from '../src/hosts/secrets.ts'

const state = vi.hoisted(() => ({
  handlers: new Map<string, (...args: unknown[]) => unknown>(),
  windows: [] as FakeWindow[],
  loadError: undefined as Error | undefined,
  destroyOnLoad: false,
}))

/** Window double that records the callbacks the module registers. */
class FakeWindow {
  readonly options: Electron.BrowserWindowConstructorOptions
  shown = false
  destroyed = false
  readonly closedListeners: (() => void)[] = []
  readonly webContents: {
    mainFrame: object
    openHandler: (() => { action: 'deny' }) | undefined
    navigateHandler: ((event: { preventDefault: () => void }) => void) | undefined
    setWindowOpenHandler: ReturnType<typeof vi.fn>
    on: ReturnType<typeof vi.fn>
  }

  constructor(options: Electron.BrowserWindowConstructorOptions) {
    this.options = options
    const webContents = {
      mainFrame: { url: 'file:///renderer/host-form.html' },
      openHandler: undefined as (() => { action: 'deny' }) | undefined,
      navigateHandler: undefined as ((event: { preventDefault: () => void }) => void) | undefined,
      setWindowOpenHandler: vi.fn((handler: () => { action: 'deny' }) => { webContents.openHandler = handler }),
      on: vi.fn((name: string, handler: (event: { preventDefault: () => void }) => void) => {
        if (name === 'will-navigate') webContents.navigateHandler = handler
      }),
    }
    this.webContents = webContents
    state.windows.push(this)
  }

  once(name: string, callback: () => void): this {
    if (name === 'closed') this.closedListeners.push(callback)
    return this
  }

  loadFile = vi.fn(async () => {
    if (state.destroyOnLoad) {
      this.destroy()
      for (const listener of this.closedListeners) listener()
    }
    if (state.loadError !== undefined) throw state.loadError
  })

  show(): void { this.shown = true }

  isDestroyed(): boolean { return this.destroyed }

  destroy(): void { this.destroyed = true }

  close(): void {
    if (this.destroyed) return
    this.destroyed = true
    for (const listener of this.closedListeners) listener()
  }
}

vi.mock('electron', () => ({
  app: { getAppPath: () => '/app' },
  BrowserWindow: FakeWindow,
  ipcMain: {
    handle: (channel: string, callback: (...args: unknown[]) => unknown) => { state.handlers.set(channel, callback) },
    removeHandler: (channel: string) => { state.handlers.delete(channel) },
  },
}))

const {
  hostFormFailureMessage, hostFormWindowOptions, openHostFormWindow,
} = await import('../src/host-form-window.ts')

const locale: DesktopLocale = { id: 'en', messages: en }

afterEach(() => {
  state.handlers.clear()
  state.windows.length = 0
  state.loadError = undefined
  state.destroyOnLoad = false
  vi.restoreAllMocks()
})

/** Invoke the form channel as the window's own frame. */
async function submitFrom(window: FakeWindow, value: unknown): Promise<unknown> {
  const handler = state.handlers.get(DESKTOP_IPC.hostForm)
  if (handler === undefined) throw new Error('form channel was not installed')
  return handler({ sender: window.webContents, senderFrame: window.webContents.mainFrame }, value)
}

const values: HostFormValues = { label: 'Spark', origin: 'https://spark.lab.ts.net', token: 'tok', allowPlainHttp: false }

/** Launch inputs for a new Host; edit tests pass stored values instead. */
const adding: HostFormLaunch = { mode: 'add', initial: null }

/** Invoke the close channel as the window's own frame. */
async function closeFrom(window: FakeWindow): Promise<void> {
  const handler = state.handlers.get(DESKTOP_IPC.hostFormClose)
  if (handler === undefined) throw new Error('close channel was not installed')
  await handler({ sender: window.webContents, senderFrame: window.webContents.mainFrame })
}

describe('hostFormWindowOptions', () => {
  it('builds one fixed, sandboxed window carrying only the locale and launch inputs', () => {
    const options = hostFormWindowOptions(locale, adding)
    expect(options).toMatchObject({ width: 420, height: 460, resizable: false, show: false, title: en.hostFormTitle })
    expect(options.webPreferences).toMatchObject({
      nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true,
      additionalArguments: ['--kh-host-form-locale=en', encodeHostFormLaunch(adding)],
    })
    expect(String(options.webPreferences?.preload)).toContain('preload-host-form.cjs')
  })

  it('titles an edit window from the stored Host copy', () => {
    const edit: HostFormLaunch = {
      mode: 'edit',
      initial: { label: 'Spark', origin: 'http://100.101.50.16:3080', allowPlainHttp: true },
    }
    const options = hostFormWindowOptions(locale, edit)
    expect(options.title).toBe(en.hostFormTitleEdit)
    expect(options.webPreferences?.additionalArguments).toEqual(['--kh-host-form-locale=en', encodeHostFormLaunch(edit)])
  })
})

describe('openHostFormWindow', () => {
  it('submits values and resolves once the window closes', async () => {
    const submit = vi.fn(async () => ({ ok: true as const }))
    const opened = openHostFormWindow({ locale, ...adding, submit })
    await vi.waitFor(() => { expect(state.handlers.size).toBe(2) })
    const window = state.windows[0]!
    await expect(submitFrom(window, values)).resolves.toEqual({ ok: true })
    expect(submit).toHaveBeenCalledWith(values)
    expect(window.shown).toBe(true)
    expect(window.webContents.openHandler?.()).toEqual({ action: 'deny' })
    const prevented = vi.fn()
    window.webContents.navigateHandler?.({ preventDefault: prevented })
    expect(prevented).toHaveBeenCalledTimes(1)
    const close = state.handlers.get(DESKTOP_IPC.hostFormClose)!
    await close({ sender: window.webContents, senderFrame: window.webContents.mainFrame })
    expect(window.destroyed).toBe(true)
    await opened
    expect(state.handlers.size).toBe(0)
  })

  it('closes only on the document request', async () => {
    const opened = openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })
    await vi.waitFor(() => { expect(state.handlers.size).toBe(2) })
    const window = state.windows[0]!
    await closeFrom(window)
    expect(window.destroyed).toBe(true)
    await opened
    expect(state.handlers.size).toBe(0)
  })

  it('rejects payloads that are not four well-formed fields', async () => {
    const submit = vi.fn(async () => ({ ok: true as const }))
    const opened = openHostFormWindow({ locale, ...adding, submit })
    await vi.waitFor(() => { expect(state.handlers.size).toBe(2) })
    const window = state.windows[0]!
    for (const value of [null, 'values', { label: 'x' }, { label: 1, origin: 'o', token: 't', allowPlainHttp: false },
      { label: 'x', origin: 'o', token: 't' }, { label: 'x', origin: 'o', token: 't', allowPlainHttp: 'yes' }]) {
      await expect(submitFrom(window, value)).resolves.toEqual({ ok: false, message: en.hostFormInvalidInput })
    }
    expect(submit).not.toHaveBeenCalled()
    window.close()
    await opened
  })

  it('rejects a message from any other frame', async () => {
    const opened = openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })
    await vi.waitFor(() => { expect(state.handlers.size).toBe(2) })
    const window = state.windows[0]!
    const handler = state.handlers.get(DESKTOP_IPC.hostForm)!
    await expect(handler({ sender: {}, senderFrame: {} }, values))
      .rejects.toThrow('desktop host form: rejected action from an unowned frame')
    await expect(handler({ sender: window.webContents, senderFrame: {} }, values))
      .rejects.toThrow('desktop host form: rejected action from an unowned frame')
    expect(() => state.handlers.get(DESKTOP_IPC.hostFormClose)!({ sender: {}, senderFrame: {} }))
      .toThrow('desktop host form: rejected action from an unowned frame')
    window.close()
    await opened
  })

  it('keeps the window open and reports a submit contract failure', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const opened = openHostFormWindow({
      locale,
      ...adding,
      submit: async () => { throw new Error('contract bug') },
    })
    await vi.waitFor(() => { expect(state.handlers.size).toBe(2) })
    const window = state.windows[0]!
    await expect(submitFrom(window, values)).resolves.toEqual({ ok: false, message: en.hostFormFailed })
    expect(window.destroyed).toBe(false)
    expect(consoleError).toHaveBeenCalled()
    window.close()
    await opened
  })

  it('destroys the window and rejects when the document cannot load', async () => {
    state.loadError = new Error('missing renderer')
    await expect(openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })).rejects.toThrow('missing renderer')
    expect(state.windows[0]!.destroyed).toBe(true)
    expect(state.handlers.size).toBe(0)
  })

  it('rejects a load failure after the window was already destroyed', async () => {
    state.destroyOnLoad = true
    state.loadError = new Error('renderer crashed')
    await expect(openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })).rejects.toThrow('renderer crashed')
    expect(state.handlers.size).toBe(0)
  })

  it('does not show a window destroyed while its document loaded', async () => {
    state.destroyOnLoad = true
    await openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })
    expect(state.windows[0]!.shown).toBe(false)
    expect(state.handlers.size).toBe(0)
  })

  it('replaces the previous window handlers when opened again', async () => {
    const first = openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })
    await vi.waitFor(() => { expect(state.handlers.size).toBe(2) })
    const second = openHostFormWindow({ locale, ...adding, submit: async () => ({ ok: true }) })
    await vi.waitFor(() => { expect(state.windows).toHaveLength(2) })
    expect(state.handlers.size).toBe(2)
    state.windows[0]!.close()
    state.windows[1]!.close()
    await Promise.all([first, second])
    expect(state.handlers.size).toBe(0)
  })
})

describe('hostFormFailureMessage', () => {
  it.each([
    ['label', en.hostFormInvalidLabel],
    ['origin', en.hostFormInvalidOrigin],
    ['plain-http', en.hostFormPlainHttpRequired],
    ['token', en.hostFormTokenRequired],
    ['duplicate-id', en.hostFormDuplicateId],
    ['duplicate-origin', en.hostFormDuplicateOrigin],
  ] as const)('maps the %s refusal to locale copy', (problem, expected) => {
    expect(hostFormFailureMessage(new DesktopHostAddError(problem), en)).toBe(expected)
  })

  it.each([
    ['unknown', en.hostFormHostUnknown],
    ['local', en.hostFormLocalHost],
    ['label', en.hostFormInvalidLabel],
    ['origin', en.hostFormInvalidOrigin],
    ['plain-http', en.hostFormPlainHttpRequired],
    ['duplicate-origin', en.hostFormDuplicateOrigin],
  ] as const)('maps the edit %s refusal to locale copy', (problem, expected) => {
    expect(hostFormFailureMessage(new DesktopHostEditError('spark', problem), en)).toBe(expected)
  })

  it('explains an unavailable keychain and hides unknown diagnostics', () => {
    expect(hostFormFailureMessage(new HostSecretsError('unavailable'), en)).toBe(en.hostFormSecretUnavailable)
    expect(hostFormFailureMessage(new HostSecretsError('write'), en)).toBe(en.hostFormFailed)
    expect(hostFormFailureMessage(new Error('secret tok was rejected'), en)).toBe(en.hostFormFailed)
    expect(hostFormFailureMessage('not an error', en)).toBe(en.hostFormFailed)
  })
})
