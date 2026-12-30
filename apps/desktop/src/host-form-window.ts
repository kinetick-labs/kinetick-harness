/**
 * Native Add Host window: one small sandboxed document with three fields, owned by the shell.
 * The form never touches the registry itself; it submits values over one narrow channel and the
 * caller validates, stores the token, and attaches the Host before the window closes.
 */

import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { app, BrowserWindow, ipcMain, type BrowserWindowConstructorOptions, type IpcMainInvokeEvent } from 'electron'
import { DESKTOP_IPC, encodeHostFormLaunch, type HostFormLaunch, type HostFormMode, type HostFormSubmitResult, type HostFormValues } from './ipc.ts'
import type { DesktopLocale, DesktopMessages } from './locale.ts'
import { DesktopHostAddError, DesktopHostEditError } from './hosts/desktop-hosts.ts'
import { HostSecretsError } from './hosts/secrets.ts'

/** How the shell adds or edits one submitted Host; errors are mapped to locale copy by this window. */
export type HostFormSubmit = (values: HostFormValues) => Promise<HostFormSubmitResult>

/** Construction inputs for {@link openHostFormWindow}. */
export interface HostFormWindowOptions {
  /** Shell-owned copy and language for the document and its title. */
  readonly locale: DesktopLocale
  /** Whether the form adds a Host or edits a stored one. */
  readonly mode: HostFormMode
  /** Stored values shown while editing, or null while adding. */
  readonly initial: HostFormLaunch['initial']
  /** Validation, token storage, and attach performed by the runtime. */
  readonly submit: HostFormSubmit
}

/**
 * Resolve the Add/Edit Host window's fixed presentation and isolated preload.
 * @param locale - shell-owned localized copy.
 * @param launch - mode and initial values the document receives.
 * @returns Sandboxed window options carrying only the locale and launch inputs to the preload.
 */
export function hostFormWindowOptions(locale: DesktopLocale, launch: HostFormLaunch): BrowserWindowConstructorOptions {
  return {
    width: 420,
    height: 460,
    useContentSize: true,
    center: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false,
    title: launch.mode === 'edit' ? locale.messages.hostFormTitleEdit : locale.messages.hostFormTitle,
    webPreferences: {
      preload: fileURLToPath(new URL('./preload-host-form.cjs', import.meta.url)),
      additionalArguments: [`--kh-host-form-locale=${locale.id}`, encodeHostFormLaunch(launch)],
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
    },
  }
}

/** Reject a payload that is not the four fields the form names. */
function parseHostFormValues(value: unknown): HostFormValues | null {
  if (typeof value !== 'object' || value === null) return null
  const record = value as Record<string, unknown>
  const label = record['label']
  const origin = record['origin']
  const token = record['token']
  const allowPlainHttp = record['allowPlainHttp']
  if (typeof label !== 'string' || typeof origin !== 'string' || typeof token !== 'string'
    || typeof allowPlainHttp !== 'boolean') return null
  return { label, origin, token, allowPlainHttp }
}

/**
 * Turn a validation or storage failure into copy the form displays.
 * @param error - Rejection from the submit callback.
 * @param messages - Shell-owned dictionary.
 * @returns A localized message; unknown failures fall back to generic copy, never diagnostics.
 */
export function hostFormFailureMessage(error: unknown, messages: DesktopMessages): string {
  if (error instanceof DesktopHostAddError) {
    switch (error.problem) {
      case 'label': return messages.hostFormInvalidLabel
      case 'origin': return messages.hostFormInvalidOrigin
      case 'plain-http': return messages.hostFormPlainHttpRequired
      case 'token': return messages.hostFormTokenRequired
      case 'duplicate-id': return messages.hostFormDuplicateId
      case 'duplicate-origin': return messages.hostFormDuplicateOrigin
    }
  }
  if (error instanceof DesktopHostEditError) {
    switch (error.problem) {
      case 'unknown': return messages.hostFormHostUnknown
      case 'local': return messages.hostFormLocalHost
      case 'label': return messages.hostFormInvalidLabel
      case 'origin': return messages.hostFormInvalidOrigin
      case 'plain-http': return messages.hostFormPlainHttpRequired
      case 'duplicate-origin': return messages.hostFormDuplicateOrigin
    }
  }
  if (error instanceof HostSecretsError && error.problem === 'unavailable') {
    return messages.hostFormSecretUnavailable
  }
  return messages.hostFormFailed
}

let disposeActiveHandlers: (() => void) | undefined

/**
 * Open the process's sole Add Host window.
 * @param options - Locale, submit callback, and the runtime that stores the token.
 * @returns Completion when the window closes, whether it added a Host or the user cancelled.
 * @throws Error when the document cannot be loaded; the window is destroyed first.
 */
export async function openHostFormWindow(options: HostFormWindowOptions): Promise<void> {
  const window = new BrowserWindow(hostFormWindowOptions(options.locale, { mode: options.mode, initial: options.initial }))
  disposeActiveHandlers?.()
  let active = true
  const disposeHandlers = (): void => {
    if (!active) return
    active = false
    for (const channel of [DESKTOP_IPC.hostForm, DESKTOP_IPC.hostFormClose]) ipcMain.removeHandler(channel)
    disposeActiveHandlers = undefined
  }
  disposeActiveHandlers = disposeHandlers
  const assertSender = (event: IpcMainInvokeEvent): void => {
    if (!active || event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame) {
      throw new Error('desktop host form: rejected action from an unowned frame')
    }
  }
  ipcMain.handle(DESKTOP_IPC.hostForm, async (event, value: unknown) => {
    assertSender(event)
    const values = parseHostFormValues(value)
    if (values === null) return { ok: false, message: options.locale.messages.hostFormInvalidInput }
    try {
      return await options.submit(values)
    } catch (error) {
      // The submit callback normally maps its own errors; a contract bug must not close the form.
      console.error(error)
      return { ok: false, message: options.locale.messages.hostFormFailed }
    }
  })
  ipcMain.handle(DESKTOP_IPC.hostFormClose, (event) => {
    assertSender(event)
    window.close()
  })
  const closed = Promise.withResolvers<void>()
  window.once('closed', () => {
    disposeHandlers()
    closed.resolve()
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event) => { event.preventDefault() })
  try {
    await window.loadFile(join(app.getAppPath(), 'renderer', 'host-form.html'))
  } catch (error) {
    disposeHandlers()
    if (!window.isDestroyed()) window.destroy()
    throw error
  }
  if (!window.isDestroyed()) window.show()
  await closed.promise
}
