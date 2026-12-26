import type { DesktopFileActions } from '@kinetick-labs/kh-client-ui-file-actions/types'
/** Typed preload operations exposed only by the Electron shell. */

export type { DesktopChannelState, DesktopChannelChangeResult } from '@kinetick-labs/kh-client-ui-settings-general/types'
import type { DesktopChannelBridge, DesktopChannelState } from '@kinetick-labs/kh-client-ui-settings-general/types'
import type { DesktopKeyboardApi, DesktopShortcutsApi } from '@kinetick-labs/kh-client-shortcuts/protocol'
import type { IpcMainInvokeEvent } from 'electron'
import type { DesktopBrowserBridge } from '@kinetick-labs/kh-client-ui-sidebar-browser/types'
import type { DesktopFileDrag } from '@kinetick-labs/kh-util-file-drag'
import type { SharedTextureClientExport } from '@kinetick-labs/kh-shared-texture/types'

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
  hostForm: 'kh-desktop:host-form',
  hostFormClose: 'kh-desktop:host-form-close',
} as const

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
