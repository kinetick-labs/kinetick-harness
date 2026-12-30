import type { DesktopFileActions } from '@kinetick-labs/kh-client-ui-file-actions/types'
/** Typed preload operations exposed only by the Electron shell. */

export type { DesktopChannelState, DesktopChannelChangeResult } from '@kinetick-labs/kh-client-ui-settings-general/types'
import type { DesktopChannelBridge, DesktopChannelState } from '@kinetick-labs/kh-client-ui-settings-general/types'
import type { DesktopKeyboardApi, DesktopShortcutsApi } from '@kinetick-labs/kh-client-shortcuts/protocol'
import type { IpcMainInvokeEvent } from 'electron'
import type { DesktopBrowserBridge } from '@kinetick-labs/kh-client-ui-sidebar-browser/types'
import type { DesktopFileDrag } from '@kinetick-labs/kh-util-file-drag'
import type { SharedTextureClientExport } from '@kinetick-labs/kh-shared-texture/types'
import type { DesktopLocale } from './locale.ts'

/** IPC channel names kept private to the desktop application bundle. */
export const DESKTOP_IPC = {
  fileSave: 'kh-desktop:file-save',
  clipboardImageRead: 'kh-desktop:clipboard-image-read',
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
  fileDragPrepare: 'kh-desktop:file-drag-prepare',
  fileDragCancel: 'kh-desktop:file-drag-cancel',
  fileDragStart: 'kh-desktop:file-drag-start',
  fileDragRelease: 'kh-desktop:file-drag-release',
  deviceInfo: 'kh-desktop:device-info',
  localeBootstrap: 'kh-desktop:locale-bootstrap',
  localeChanged: 'kh-desktop:locale-changed',
  updatesChannelGet: 'kh-desktop:updates-channel-get',
  updatesChannelSet: 'kh-desktop:updates-channel-set',
  updatesChannelUnlock: 'kh-desktop:updates-channel-unlock',
  updatesChannelChanged: 'kh-desktop:updates-channel-changed',
  updatesStatus: 'kh-desktop:updates-status',
  updatesOpen: 'kh-desktop:updates-open',
  updatesPresentation: 'kh-desktop:updates-presentation',
  nativeThemeSet: 'kh-desktop:native-theme-set',
  windowFullscreen: 'kh-desktop:window-fullscreen',
  windowsAppearance: 'kh-desktop:windows-appearance',
  linuxMaximized: 'kh-desktop:linux-maximized',
  linuxCaption: 'kh-desktop:linux-caption',
  windowsMenu: 'kh-desktop:windows-menu',
  terminalSelectAll: 'kh-desktop:terminal-select-all',
  sharedTexture: 'kh-desktop:shared-texture',
  sharedTextureImported: 'kh-desktop:shared-texture-imported',
  sharedTextureReleased: 'kh-desktop:shared-texture-released',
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

/** Whether the native Host form adds a new remote Host or edits a stored one. */
export type HostFormMode = 'add' | 'edit'

/** Stored values the shell shows when the form edits an existing remote Host. */
export interface HostFormInitial {
  readonly label: string
  readonly origin: string
  readonly allowPlainHttp: boolean
}

/** Launch inputs the shell passes to the Add or Edit Host window. */
export interface HostFormLaunch {
  readonly mode: HostFormMode
  /** Stored values for an edit; null while adding a Host. */
  readonly initial: HostFormInitial | null
}

/** Values the isolated Add/Edit Host form submits; every field is raw user input. */
export interface HostFormValues {
  readonly label: string
  readonly origin: string
  /** Blank while editing keeps the stored token. */
  readonly token: string
  /** Explicit consent to connect over plain `http:` with no TLS. */
  readonly allowPlainHttp: boolean
}

/** Command-line argument prefix carrying the form's launch inputs to its preload. */
export const HOST_FORM_OPTIONS_ARGUMENT = '--kh-host-form-options='

/**
 * Serialize the form launch inputs for the isolated document's argument list.
 * @param launch - Mode and initial values the form starts from.
 * @returns One `--kh-host-form-options=` argument.
 */
export function encodeHostFormLaunch(launch: HostFormLaunch): string {
  return `${HOST_FORM_OPTIONS_ARGUMENT}${encodeURIComponent(JSON.stringify(launch))}`
}

/**
 * Parse the launch inputs from a process argument list.
 * @param argv - Arguments passed to the preload process.
 * @returns The decoded launch inputs; a window without the argument adds a Host with empty fields.
 * @throws Error when the argument is malformed.
 */
export function parseHostFormLaunch(argv: readonly string[]): HostFormLaunch {
  const argument = argv.find(candidate => candidate.startsWith(HOST_FORM_OPTIONS_ARGUMENT))
  if (argument === undefined) return { mode: 'add', initial: null }
  let decoded: unknown
  try {
    decoded = JSON.parse(decodeURIComponent(argument.slice(HOST_FORM_OPTIONS_ARGUMENT.length)))
  } catch (error) {
    throw new Error('desktop host form: invalid launch options', { cause: error })
  }
  if (typeof decoded !== 'object' || decoded === null) throw new Error('desktop host form: invalid launch options')
  const record = decoded as Record<string, unknown>
  const mode = record['mode']
  const initial = record['initial']
  if (mode !== 'add' && mode !== 'edit') throw new Error('desktop host form: invalid launch options')
  if (mode === 'add') {
    if (initial !== null) throw new Error('desktop host form: invalid launch options')
    return { mode, initial: null }
  }
  if (typeof initial !== 'object' || initial === null) throw new Error('desktop host form: invalid launch options')
  const fields = initial as Record<string, unknown>
  if (typeof fields['label'] !== 'string' || typeof fields['origin'] !== 'string'
    || typeof fields['allowPlainHttp'] !== 'boolean') throw new Error('desktop host form: invalid launch options')
  return { mode, initial: { label: fields['label'], origin: fields['origin'], allowPlainHttp: fields['allowPlainHttp'] } }
}

/** Outcome shown inside the form; a failure keeps the window open with locale-owned copy. */
export type HostFormSubmitResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly message: string }

/** The only surface the Add/Edit Host document receives. */
export interface HostFormApi {
  /** Copy and language the main process selected for this window. */
  readonly locale: DesktopLocale
  /** Which operation the form performs. */
  readonly mode: HostFormMode
  /** Stored values to initialize the fields with, or null for a new Host. */
  readonly initial: HostFormInitial | null
  /**
   * Validate and submit a Host.
   * @param values - Name, address, token, and plain-HTTP choice exactly as typed.
   * @returns Success, or a localized message to display without closing the form.
   */
  submit(values: HostFormValues): Promise<HostFormSubmitResult>
  /** Ask the shell to close the form; the document has no other window controls. */
  close(): Promise<void>
}

/** Desktop release update state rendered by desktop-owned UI. */
export type DesktopUpdatePreparationFailureKind = 'stop-failed' | 'tasks-unavailable' | 'fullscreen-timeout'

export interface DesktopUpdateState {
  readonly phase: 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installing' | 'ready' | 'error'
  readonly version?: string
  readonly message?: string
  /** Main-owned diagnostics without subprocess output or credentials; hidden until expanded. */
  readonly technicalDetails?: string
  readonly percent?: number
  readonly failedOperation?: 'check' | 'download' | 'install' | 'configuration'
  /** Main-owned preparation cause; UI wording is selected by the active locale. */
  readonly preparationFailure?: DesktopUpdatePreparationFailureKind
  /** Current filesystem failure, independent of previous cache cleanup attempts. */
  readonly downloadFailure?: 'space' | 'permission' | 'busy'
}

/** Classified failure copy selected by the Web locale without exposing raw updater diagnostics. */
export type DesktopUpdateFailureKind =
  | 'configuration'
  | 'check'
  | 'check-network'
  | 'download'
  | 'download-network'
  | 'download-space'
  | 'download-permission'
  | 'download-busy'
  | 'install'
  | 'install-network'
  | 'stop-failed'
  | 'tasks-unavailable'
  | 'fullscreen-timeout'

/** Semantic status content; actions open main-process confirmation dialogs only. */
export interface DesktopUpdatePresentation {
  readonly phase: DesktopUpdateState['phase']
  readonly version?: string
  readonly percent?: number
  readonly failure?: DesktopUpdateFailureKind
  readonly configurationError?: DesktopChannelState['error']
}

/** Product documents cannot supply update versions, package URLs, or installation authorization. */
export interface KhDesktopProductApi {
  readonly fileActions: DesktopFileActions
  readonly protocolVersion: 1
  readonly browser: DesktopBrowserBridge
  readonly fileDrag: DesktopFileDrag
  /** Host registry reads and switching; the wire types stay in this module. */
  readonly hosts: DesktopHostsApi
  readonly keyboard: DesktopKeyboardApi
  readonly shortcuts: DesktopShortcutsApi
  /**
   * Local machine description for the feedback questionnaire.
   * @returns `name=value` fields separated by `; `, with no hostname, user name, or serial number.
   */
  deviceInfo(): Promise<string>
  /**
   * Textures the Desktop Host presents in this window; see {@link SharedTextureClientExport}. Desktop-internal: frame
   * forwarding consumes it for the document's whole life, so plugins use frame forwarding instead.
   */
  readonly textures: SharedTextureClientExport
  readonly updates: {
    readonly channels: DesktopChannelBridge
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
