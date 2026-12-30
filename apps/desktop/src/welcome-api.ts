/** Operations available to the isolated native welcome renderer. */

import type { DesktopLocale } from './locale.ts'

/** Private native welcome channels, installed only while its window exists. */
export const WELCOME_IPC = {
  saveApiKey: 'kh-welcome:save-api-key',
  skip: 'kh-welcome:skip',
  takeNotice: 'kh-welcome:take-notice',
} as const

/** Credential writes return a safe outcome without exposing Host diagnostics. */
export type WelcomeSaveResult = { readonly ok: true } | { readonly ok: false }

/**
 * One-time notification retained by the main process until Welcome receives it:
 * a startup recovery moved the credentials document aside.
 */
export type WelcomeNotice = 'credentials-reset'

/** Host-owned operations used by the welcome window. */
export interface WelcomeOperations {
  /** @returns the pending notification, clearing it before another renderer can receive it. */
  takeNotice(): Promise<WelcomeNotice | undefined>
  /**
   * Store the DeepSeek provider's key before entering the workspace.
   * @param value - validated, trimmed API key.
   * @returns whether the write completed, without private error details.
   */
  saveApiKey(value: string): Promise<WelcomeSaveResult>
  /**
   * Enter the workspace without writing an onboarding-completion setting.
   * @returns completion after the workspace opens.
   */
  skip(): Promise<void>
}

/** The renderer receives localized copy and write-only credential operations. */
export type WelcomeApi = DesktopLocale & WelcomeOperations

/** Authentication facts supplied at cold start. */
export interface WelcomeAuthentication {
  readonly hasApiKey: boolean
}

/**
 * Decide whether a startup requires the welcome entry.
 * @param authentication - whether any provider API key is configured.
 * @returns true only when no API key is configured for any provider.
 */
export function needsWelcome(authentication: WelcomeAuthentication): boolean {
  return !authentication.hasApiKey
}
