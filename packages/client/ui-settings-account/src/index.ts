/** Host configuration for the account settings client. */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@kinetick-labs/kh-settings'
import { Config } from './config.ts'

export { Config }

/**
 * Restrict the settings document to account-owned onboarding progress.
 * @param ctx - Host context owning the settings document.
 * @param _config - validated Config; unused on the Host.
 */
export function apply(ctx: Context, _config: Config): void {
  ctx.inject(['settings'], (scope) => {
    scope.effect(() => scope.settings.configure({ auto: false }, ctx.fiber))
  })
}
