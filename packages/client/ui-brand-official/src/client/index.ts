/** Official Kinetick Harness occupants: the profile-gated sidebar brand slots and the home pulse frame layer. */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@kinetick-labs/kh-client-ui-renderer/client'
import type {} from '@kinetick-labs/kh-client-ui-sidebar/client'
import type {} from '@kinetick-labs/kh-client-ui-conversation/client'
import { PixelPulse } from './home-pulse/PixelPulse.tsx'
import { OfficialBrandMark, OfficialBrandName } from './Brand.tsx'

/** Required services: the UI slot registry, and `theme`, whose owner publishes the `useTheme` prop the pulse reads. */
export const inject = ['slots', 'theme']

/**
 * Fill official sidebar artwork and frame the blank home with the pulse decoration.
 * @param ctx - Client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.slots.inject('conversation.hero.frame', () => ctx.slots.register({
    name: 'conversation.hero.frame',
    id: 'pixel-pulse',
  }, PixelPulse))
  if (process.env.KH_CLIENT_BUILD_PROFILE !== 'official') return
  ctx.slots.inject('sidebar.brand.mark', () =>
    ctx.slots.inject('sidebar.brand.name', function* () {
      yield ctx.slots.register({ name: 'sidebar.brand.mark' }, OfficialBrandMark)
      yield ctx.slots.register({ name: 'sidebar.brand.name' }, OfficialBrandName)
    }))
}
