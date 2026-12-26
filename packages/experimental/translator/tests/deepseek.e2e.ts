/** Explicitly enabled billed Flash smoke through the actual native official provider. */
import type { ModuleLoaderV2 } from '@deepseek-ai/cordis-plugin-loader'
import { boot } from '@kinetick-labs/kh-app-boot'
import AuxiliaryModel from '@kinetick-labs/kh-auxiliary-model'
import * as ModelSlot from '@kinetick-labs/kh-auxiliary-model/slot'
import LlmRuntime from '@kinetick-labs/kh-llm'
import { type SessionId } from '@kinetick-labs/kh-session'
import SessionStore from '@kinetick-labs/kh-session-store'
import * as JsonlPersistence from '@kinetick-labs/kh-session-persistence-jsonl'
import * as Official from '@kinetick-labs/kh-llm-deepseek-api-key'
import KinetickAuth from '@kinetick-labs/kh-deepseek-auth'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import Translator from '../src/index.ts'
import { brandString } from '@kinetick-labs/kh-brand'
import { createLiveSession, MemorySessionDataService } from '@kinetick-labs/kh-agent-loop-testkit'

const enabled = process.env.KH_TRANSLATION_DEEPSEEK_LIVE === '1' && (process.env.DEEPSEEK_API_KEY?.length ?? 0) > 0

it.skipIf(!enabled)('translates a small independent billed query with exact Flash and thinking off', async () => {
  const root = await mkdtemp(join(tmpdir(), 'kh-paid-translation-live-'))
  const previousHome = process.env.KH_HOME
  process.env.KH_HOME = root
  let close: (() => Promise<void>) | undefined
  try {
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, JSON.stringify([
      { id: 'llm', name: '@kinetick-labs/kh-llm' },
      { id: 'auxiliary-model', name: '@kinetick-labs/kh-auxiliary-model' },
      { id: 'auxiliary-model-translation', name: '@kinetick-labs/kh-auxiliary-model/slot',
        config: { model: { provider: 'deepseek-official', model: 'deepseek-flash' }, reasoningEffort: 'off' } },
      { id: 'sessions', name: '@kinetick-labs/kh-session-store' },
      { id: 'storage', name: '@kinetick-labs/kh-session-persistence-jsonl', config: { root: join(root, 'sessions'), compression: 'none' } },
      { id: 'deepseek-auth', name: '@kinetick-labs/kh-deepseek-auth' },
      { id: 'official-live-owner', name: '@kinetick-labs/kh-llm-deepseek-api-key' },
      { id: 'translator', name: '@kinetick-labs/kh-experimental-translator', config: { llmMaxOutputTokens: 128 } },
    ]))
    const modules = new Map<string, unknown>([
      ['@kinetick-labs/kh-auxiliary-model', AuxiliaryModel],
      ['@kinetick-labs/kh-auxiliary-model/slot', ModelSlot],
      ['@kinetick-labs/kh-llm', LlmRuntime], ['@kinetick-labs/kh-session-store', SessionStore],
      ['@kinetick-labs/kh-session-persistence-jsonl', JsonlPersistence],
      ['@kinetick-labs/kh-deepseek-auth', KinetickAuth],
      ['@kinetick-labs/kh-llm-deepseek-api-key', Official], ['@kinetick-labs/kh-experimental-translator', Translator],
    ])
    const ctx = await boot('paid-translation-live', configPath, [], (host) => {
      const source: ModuleLoaderV2 = {
        version: 'v2', loadCache: new Map(),
        async import(specifier) {
          if (!modules.has(specifier)) throw new Error(`Unexpected live fixture import: ${specifier}`)
          return modules.get(specifier)
        },
        register(): never { throw new Error('Unexpected module hook registration') },
        getOrCreateModuleJob(): never { throw new Error('Unexpected module job creation') },
        resolveSync(): never { throw new Error('Unexpected synchronous module resolution') },
        load(): never { throw new Error('Unexpected module load') },
      }
      host.loader.internal = source
    })
    close = async () => { await ctx.fiber.dispose() }
    await ctx.plugin(MemorySessionDataService)
    const session = await createLiveSession(ctx, { id: brandString<SessionId>('paid-live-translation'), meta: { cwd: root } })
    await using _writer = await ctx.sessionPersistence.create(session.header)
    expect(await ctx.translator.availableProviders()).toContain('llm')
    const result = await ctx.translator.translate(ctx.translator.resolve({ provider: 'llm', text: 'Hello world.',
      targetLanguage: 'zh', sourceLanguage: 'en', sessionId: session.id }))
    expect(result).toContain('world')
    expect(session.deriveMessages()).toEqual([])
    await using reader = await ctx.sessionPersistence.open(session.id, 'read')
    const events = (await reader.read()).events
    expect(events).toHaveLength(2)
    expect(events[0]).toMatchObject({ type: 'plugin:translator/request', ignorable: true,
      data: { provider: 'deepseek-official', metadata: { modelRequest: { config: {
        provider: 'deepseek-official', model: 'deepseek-flash', reasoningEffort: 'off', maxTokens: 128,
      } } } },
    })
    expect(events[1]).toMatchObject({ type: 'plugin:translator/result', ignorable: true, data: { requestSeq: 0, text: result } })
  } finally {
    await close?.()
    if (previousHome === undefined) Reflect.deleteProperty(process.env, 'KH_HOME')
    else process.env.KH_HOME = previousHome
    await rm(root, { recursive: true, force: true })
  }
})
