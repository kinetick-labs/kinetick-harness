/** Isolated bridge for the shell-owned Add/Edit Host form; the document never sees IPC directly. */

import { contextBridge, ipcRenderer } from 'electron'
import { DESKTOP_IPC, parseHostFormLaunch, type HostFormApi, type HostFormSubmitResult, type HostFormValues } from './ipc.ts'
import { resolveDesktopLocale } from './locale.ts'

const prefix = '--kh-host-form-locale='
const locale = process.argv.find(argument => argument.startsWith(prefix))?.slice(prefix.length)
if (locale === undefined) throw new Error('desktop host form: missing window locale')
const launch = parseHostFormLaunch(process.argv)

const api: HostFormApi = {
  locale: resolveDesktopLocale(locale),
  mode: launch.mode,
  initial: launch.initial,
  submit: (values: HostFormValues) =>
    ipcRenderer.invoke(DESKTOP_IPC.hostForm, values) as Promise<HostFormSubmitResult>,
  close: () => ipcRenderer.invoke(DESKTOP_IPC.hostFormClose) as Promise<void>,
}

contextBridge.exposeInMainWorld('khHostForm', api)
