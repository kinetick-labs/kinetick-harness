/** Typed preload operations exposed only by the Electron shell. */

import type { DesktopKeyboardApi, DesktopShortcutsApi } from '@kinetick-labs/kh-client-shortcuts/protocol'
import type { IpcMainInvokeEvent } from 'electron'
import type { DesktopBrowserBridge } from '@kinetick-labs/kh-client-ui-sidebar-browser/types'
import type { DesktopLocale } from './locale.ts'

/** IPC channel names kept private to the desktop application bundle. */
export const DESKTOP_IPC = {
  shortcutsInput: 'kh-desktop:shortcuts-input',
  shortcutsCloseWindow: 'kh-desktop:shortcuts-close-window',
  shortcutsGet: 'kh-desktop:shortcuts-get',
  shortcutsEdit: 'kh-desktop:shortcuts-edit',
  shortcutsChanged: 'kh-desktop:shortcuts-changed',
  shortcutsRecording: 'kh-desktop:shortcuts-recording',
  boot: 'kh-desktop:boot',
  enterWorkspace: 'kh-desktop:enter-workspace',
  onboardingActive: 'kh-desktop:onboarding-active',
  onboardingApiKey: 'kh-desktop:onboarding-api-key',
  bootFailed: 'kh-desktop:boot-failed',
  browserAcquire: 'kh-desktop:browser-acquire',
  browserRelease: 'kh-desktop:browser-release',
  browserOpenRequested: 'kh-desktop:browser-open-requested',
  directoryPick: 'kh-desktop:directory-pick',
  deviceInfo: 'kh-desktop:device-info',
  localeBootstrap: 'kh-desktop:locale-bootstrap',
  localeChanged: 'kh-desktop:locale-changed',
  updatesStatus: 'kh-desktop:updates-status',
  updatesOpen: 'kh-desktop:updates-open',
  updatesPresentation: 'kh-desktop:updates-presentation',
  nativeThemeSet: 'kh-desktop:native-theme-set',
  windowFullscreen: 'kh-desktop:window-fullscreen',
  windowsAppearance: 'kh-desktop:windows-appearance',
  windowsMenu: 'kh-desktop:windows-menu',
  hosts: 'kh-desktop:hosts',
  hostForm: 'kh-desktop:host-form',
  hostFormClose: 'kh-desktop:host-form-close',
} as const

/** Availability of one registry Host as the shell last probed it. */
export type DesktopHostState = 'pending' | 'ready' | 'unavailable'

/** Why a Host has no session; the UI selects its own wording from this cause. */
export type DesktopHostUnavailableReason = 'unreachable' | 'authentication' | 'refused' | 'not-spawned'

/** One registered Host and whether the shell can proxy to it right now. */
export interface DesktopHostStatus {
  readonly id: string
  readonly kind: 'local' | 'remote'
  readonly label: string
  readonly state: DesktopHostState
  /** Cause of `state: 'unavailable'`; absent for every other state. */
  readonly reason?: DesktopHostUnavailableReason
}

/** One entry the Hosts registry reader dropped, by its position in the file. */
export type DesktopHostsRejection = {
  readonly index: number
  /** Entry `id` when it was present and a string, else null. */
  readonly id: string | null
  readonly reason: 'kind' | 'id' | 'label' | 'origin' | 'credential' | 'runtimeDir' | 'fingerprint'
    | 'protocolVersion' | 'timestamp' | 'requireTls' | 'duplicate-id' | 'duplicate-origin'
}

/** Everything the Hosts channel answers with: the registry, its probe state, and the active id. */
export interface DesktopHostsSnapshot {
  /** Host the shell currently proxies to, or null before the spawned Host is registered. */
  readonly activeHostId: string | null
  readonly hosts: readonly DesktopHostStatus[]
  /** Entries the registry reader dropped, so the UI can explain a Host that is missing. */
  readonly rejected: readonly DesktopHostsRejection[]
}

/** Request the Hosts channel accepts; every operation replies with a {@link DesktopHostsSnapshot}. */
export type DesktopHostsRequest =
  | { readonly operation: 'list' }
  | { readonly operation: 'active' }
  | { readonly operation: 'switch'; readonly hostId: string }

/** Hosts operations the product document may call; each answer is one whole snapshot. */
export interface DesktopHostsApi {
  /** @returns Every registered Host with its probe state and the active id. */
  list(): Promise<DesktopHostsSnapshot>
  /** @returns The same snapshot shape, so the caller never stitches two replies together. */
  active(): Promise<DesktopHostsSnapshot>
  /**
   * Make a registered Host the one the window proxies to.
   * @param hostId - Registry id of the Host to activate.
   * @returns The snapshot after activation.
   */
  switch(hostId: string): Promise<DesktopHostsSnapshot>
}

/** Values the isolated Add Host form submits; every field is raw user input. */
export interface HostFormValues {
  readonly label: string
  readonly origin: string
  readonly token: string
}

/** Outcome shown inside the form; a failure keeps the window open with locale-owned copy. */
export type HostFormSubmitResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly message: string }

/** The only surface the Add Host document receives. */
export interface HostFormApi {
  /** Copy and language the main process selected for this window. */
  readonly locale: DesktopLocale
  /**
   * Validate and add a Host.
   * @param values - Name, address, and token exactly as typed.
   * @returns Success, or a localized message to display without closing the form.
   */
  submit(values: HostFormValues): Promise<HostFormSubmitResult>
  /** Ask the shell to close the form; the document has no other window controls. */
  close(): Promise<void>
}

/** Desktop release update state rendered by desktop-owned UI. */
export type DesktopUpdatePreparationFailureKind = 'stop-failed' | 'tasks-changed' | 'tasks-unavailable'

export interface DesktopUpdateState {
  readonly phase: 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installing' | 'ready' | 'error'
  readonly version?: string
  readonly message?: string
  /** Main-owned diagnostics without subprocess output or credentials; hidden until expanded. */
  readonly technicalDetails?: string
  readonly percent?: number
  readonly failedOperation?: 'check' | 'download' | 'install'
  /** Main-owned preparation cause; UI wording is selected by the active locale. */
  readonly preparationFailure?: DesktopUpdatePreparationFailureKind
}

/** Classified failure copy selected by the Web locale without exposing raw updater diagnostics. */
export type DesktopUpdateFailureKind =
  | 'check'
  | 'check-network'
  | 'download'
  | 'download-network'
  | 'install'
  | 'install-network'
  | 'stop-failed'
  | 'tasks-changed'
  | 'tasks-unavailable'

/** Semantic status content; actions open main-process confirmation dialogs only. */
export interface DesktopUpdatePresentation {
  readonly phase: DesktopUpdateState['phase']
  readonly version?: string
  readonly percent?: number
  readonly failure?: DesktopUpdateFailureKind
}

/** Product documents cannot supply update versions, package URLs, or installation authorization. */
export interface KhDesktopProductApi {
  readonly protocolVersion: 1
  readonly browser: DesktopBrowserBridge
  /** Host registry reads and switching; the wire types stay in this module. */
  readonly hosts: DesktopHostsApi
  readonly keyboard: DesktopKeyboardApi
  readonly shortcuts: DesktopShortcutsApi
  /**
   * Local machine description for the feedback questionnaire.
   * @returns `name=value` fields separated by `; `, with no hostname, user name, or serial number.
   */
  deviceInfo(): Promise<string>
  readonly updates: {
    status(): Promise<DesktopUpdatePresentation>
    open(): Promise<void>
    subscribe(listener: (state: DesktopUpdatePresentation) => void): () => void
  }
}

/** Scheme of Desktop-owned application documents. */
export const SCHEME = 'kh-app'

/**
 * Reject IPC outside the allowed Desktop document origins.
 * @param event - IPC caller whose frame URL supplies the origin.
 * @param hostnames - Desktop document hosts allowed for this operation.
 */
export function assertDesktopSender(event: IpcMainInvokeEvent, hostnames: readonly string[]): void {
  const senderFrame = event.senderFrame
  if (senderFrame === null) throw new Error('kh desktop: rejected IPC without a sender frame')
  const url = new URL(senderFrame.url)
  if (url.protocol !== `${SCHEME}:` || !hostnames.includes(url.hostname)) {
    throw new Error('kh desktop: rejected IPC from an unowned renderer')
  }
}
