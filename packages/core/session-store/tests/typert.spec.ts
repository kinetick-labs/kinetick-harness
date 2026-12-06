import { fixtureLive } from './fixtures.ts'
import { MemorySessionDataService } from '@kinetick-labs/kh-agent-loop-testkit'
import { describe, expect, it, onTestFinished } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import type { SessionId } from '@kinetick-labs/kh-session'
import SessionStore from '@kinetick-labs/kh-session-store'
import TypertRegistry from '@kinetick-labs/kh-typert-registry'
import { brandString } from '@kinetick-labs/kh-brand'

describe('Session Typert provider', () => {
  it('contributes live Session lookup in either service load order', async () => {
    const ctx = new Context()
    onTestFinished(async () => { await ctx.fiber.dispose() })
    const sessionFiber = ctx.plugin(SessionStore)
    await sessionFiber
    await ctx.plugin(MemorySessionDataService)
    await ctx.plugin(TypertRegistry)
    const session = (await fixtureLive(ctx, brandString<SessionId>('remote-session')))

    const lookup = ctx.typert.lookups.get('session')
    expect(lookup).toMatchObject({
      parameter: 'session',
      wire: 'sessionId',
      resource: 'session',
      hostTypeSymbol: '@kinetick-labs/kh-session#Session',
      wireTypeSymbol: '@kinetick-labs/kh-session/types#SessionId',
    })
    expect(lookup?.resolve(session.id)).toBe(session)

    await sessionFiber.dispose()
    expect(ctx.typert.lookups.get('session')).toBeUndefined()
  })
})
