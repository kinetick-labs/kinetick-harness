/** Turns on the official endpoint report credential failures on the model request, after the prompt is recorded. */
import { afterEach, expect, it, vi } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { createTestAgent } from '@kinetick-labs/kh-agent-loop-testkit'
import LlmRuntime, { createUserMessage } from '@kinetick-labs/kh-llm'
import AgentRegistry from '@kinetick-labs/kh-agent'
import AgentLoop from '@kinetick-labs/kh-agent-loop'
import { type SessionId } from '@kinetick-labs/kh-session'
import SessionStore from '@kinetick-labs/kh-session-store'
import PersistedSessionDataService from '@kinetick-labs/kh-session-data-persisted'
import SessionProjectionRegistry from '@kinetick-labs/kh-session-projection'
import SystemPrompt from '@kinetick-labs/kh-system-prompt'
import ToolRuntime from '@kinetick-labs/kh-tools'
import * as NativeToolRegistry from '@kinetick-labs/kh-tool-registry-native'
import * as DeepSeek from '@kinetick-labs/kh-llm-deepseek-api-key'
import DeepSeekAuth from '@kinetick-labs/kh-deepseek-auth'
import { brandString } from '@kinetick-labs/kh-brand'

const contexts: Context[] = []
afterEach(async () => {
  for (const ctx of contexts.splice(0)) await ctx.fiber.dispose()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

it('records the prompt and fails the request when the official endpoint has a malformed key', async () => {
  vi.stubEnv('DEEPSEEK_API_KEY', 'invalid\nheader')
  const fetch = vi.spyOn(globalThis, 'fetch')
  const ctx = new Context()
  contexts.push(ctx)
  for (const plugin of [
    LlmRuntime, SessionStore, PersistedSessionDataService, SessionProjectionRegistry, SystemPrompt, ToolRuntime, AgentRegistry,
  ]) {
    await ctx.plugin(plugin)
  }
  await ctx.plugin(NativeToolRegistry)
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(DeepSeek, {})
  const agent = await createTestAgent(ctx, brandString<SessionId>('malformed-official-key'), { provider: 'deepseek-official', model: 'deepseek-flash' })
  agent.followup(createUserMessage({ content: [{ type: 'text', text: 'hello' }], source: { kind: 'user' } }))
  await agent.whenIdle()
  const events = agent.session.snapshotEvents()
  expect(events.map(event => event.type)).toContain('user/message')
  expect(events.find(event => event.type === 'assistant/attempt')?.data).toMatchObject({
    stream: [{ chunk: { type: 'finish', reason: { kind: 'error', failure: { code: 'INVALID_CREDENTIAL' } } } }],
  })
  expect(fetch).not.toHaveBeenCalled()
})
