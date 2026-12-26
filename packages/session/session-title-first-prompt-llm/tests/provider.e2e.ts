import { AuxiliaryModel } from '@kinetick-labs/kh-auxiliary-model'
import * as ModelSlot from '@kinetick-labs/kh-auxiliary-model/slot'
import { liveConfig } from '../../../settings/settings/tests/live-config.ts'
import AgentRegistry from '@kinetick-labs/kh-agent'
import { createUserMessage } from '@kinetick-labs/kh-llm'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import LlmRuntime from '@kinetick-labs/kh-llm'
import * as LlmDeepSeek from '@kinetick-labs/kh-llm-deepseek-api-key'
import KinetickAuth from '@kinetick-labs/kh-deepseek-auth'
import { type SessionId } from '@kinetick-labs/kh-session'
import SessionStore from '@kinetick-labs/kh-session-store'
import SessionTitleService from '@kinetick-labs/kh-session-title'
import PersistedSessionDataService from '@kinetick-labs/kh-session-data-persisted'
import SessionProjectionRegistry from '@kinetick-labs/kh-session-projection'
import { createLiveSession } from '@kinetick-labs/kh-agent-loop-testkit'
import * as FirstMessageTitleProvider from '@kinetick-labs/kh-session-title-first-prompt-llm'
import { brandString } from '@kinetick-labs/kh-brand'

const contexts: Context[] = []

afterEach(async () => {
  await Promise.all(contexts.splice(0).map(ctx => ctx.fiber.dispose()))
})

describe.skipIf(!process.env.DEEPSEEK_API_KEY)('first-prompt title provider with real DeepSeek API', () => {
  it('replaces the fallback with a short model title', async () => {
    const ctx = new Context()
    contexts.push(ctx)
    await ctx.plugin(LlmRuntime)
    await ctx.plugin(KinetickAuth)
    await ctx.plugin(LlmDeepSeek, { thinking: 'disabled' })
    await ctx.plugin(SessionStore)
    await ctx.plugin(PersistedSessionDataService)
    await ctx.plugin(SessionProjectionRegistry)
    await ctx.plugin(AgentRegistry)
    await ctx.plugin(SessionTitleService, {
      fallbackMaxWords: 5,
      fallbackMaxBytes: 40,
      maxTitleBytes: 80,
    })
    await ctx.plugin(FirstMessageTitleProvider, {
      targetWords: 5,
      targetCjkCharacters: 10,
      maxInputBytes: 4_096,
      maxOutputTokens: 64,
      timeoutMs: 60_000,
    })
    await ctx.plugin(AuxiliaryModel)
    await liveConfig(ctx, { ...ModelSlot, name: 'auxiliary-model-session-title' }, {
      model: { provider: 'deepseek-official', model: 'deepseek-v4-flash' },
    })
    const session = await createLiveSession(ctx, { id: brandString<SessionId>('real-title-provider') })
    session.append('turn/start', {
      turn: 1,
    })
    const message = session.append('user/message', createUserMessage({
      content: [{ type: 'text', text: 'Explain why append-only logs make session titles durable.' }],
      source: { kind: 'user' },
    }), { surfaceOp: 'append' })

    const title = await ctx.sessionTitle.refresh(session)

    expect(title).toMatchObject({
      messageSeqs: [message.seq],
      source: {
        kind: 'provider',
        provider: 'session-title-first-prompt-llm',
        model: { provider: 'deepseek-official', model: 'deepseek-v4-flash' },
      },
    })
    expect(title?.title.length).toBeGreaterThan(0)
    expect(Buffer.byteLength(title?.title ?? '', 'utf8')).toBeLessThanOrEqual(80)
  })
})
