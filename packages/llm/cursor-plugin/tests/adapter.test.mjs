import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { CursorLlmAdapter } from '../lib/types/adapter.js'
import { HarnessSessionStore } from '../lib/types/harness-session.js'
import { readRequest } from '../lib/types/transcript.js'

function user(text) {
  return { role: 'user', content: [{ type: 'text', text }] }
}

function assistantText(text) {
  return { role: 'assistant', content: [{ type: 'text', text }], source: { kind: 'model', provider: 'cursor', model: 'composer-2.5' } }
}

function assistantCall(id, name, args) {
  return {
    role: 'assistant',
    content: [{ type: 'tool-call', id, name, arguments: JSON.stringify(args) }],
    source: { kind: 'model', provider: 'cursor', model: 'composer-2.5' },
  }
}

function toolResult(id, text) {
  return {
    role: 'tool',
    toolCallId: id,
    content: [{ type: 'text', text }],
    source: { kind: 'tool', callId: id },
  }
}

function fakeHarnessSdk(script) {
  const creates = []
  let next = 1

  return {
    creates,
    async create(options) {
      creates.push(options)
      const agentId = `agent-${next++}`
      const customTools = options.local?.customTools ?? {}
      return {
        agentId,
        model: options.model,
        async send(prompt) {
          const run = {
            id: `run-${agentId}-${creates.length}`,
            agentId,
            status: 'running',
            supports: () => true,
            unsupportedReason: () => undefined,
            async *stream() {
              yield* script({ prompt, customTools, agentId })
            },
            async wait() {
              run.status = 'finished'
              return { id: run.id, status: 'finished', result: 'ok', usage: { inputTokens: 3, outputTokens: 2, cacheReadTokens: 0, cacheWriteTokens: 0, totalTokens: 5 } }
            },
            async cancel() {
              run.status = 'cancelled'
            },
            conversation: async () => [],
            onDidChangeStatus: () => () => {},
          }
          return run
        },
        close() {},
        async reload() {},
        async [Symbol.asyncDispose]() {},
        async listArtifacts() { return [] },
        async downloadArtifact() { return Buffer.from('') },
        async getUsage() { return { runs: [] } },
        async summarize() { throw new Error('unused') },
      }
    },
  }
}

async function collect(stream) {
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return chunks
}

function finishOf(chunks) {
  return chunks.find((chunk) => chunk.type === 'finish')
}

describe('transcript', () => {
  it('reads the latest system message and tool results', () => {
    const transcript = readRequest({
      provider: 'cursor',
      model: 'composer-2.5',
      system: 'ignored once a system message exists',
      messages: [
        { role: 'system', content: [{ type: 'text', text: 'You are the harness agent.' }], source: { kind: 'system-prompt' } },
        user('Read the file'),
        assistantCall('call-1', 'read_file', { path: 'README.md' }),
        toolResult('call-1', 'plugin readme'),
      ],
      tools: [{ name: 'read_file', description: 'Read a file', parameters: { type: 'object' } }],
    })

    assert.equal(transcript.systemPrompt, 'You are the harness agent.')
    assert.equal(transcript.messages[2].role, 'toolResult')
    assert.equal(transcript.messages[2].toolCallId, 'call-1')
    assert.equal(transcript.tools[0].name, 'read_file')
  })
})

describe('cursor provider', () => {
  it('streams a text reply for a session turn', async () => {
    const sdk = fakeHarnessSdk(async function* ({ prompt }) {
      assert.match(prompt, /Summarize the repo/)
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: 'The repo is a Harness plugin.' }] },
      }
    })
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [{ id: 'composer-2.5', displayName: 'Composer 2.5' }],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    const chunks = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-1',
      messages: [user('Summarize the repo')],
    }))

    assert.equal(sdk.creates.length, 1)
    assert.deepEqual(sdk.creates[0].tools, ['mcp'])
    assert.equal(finishOf(chunks)?.reason.kind, 'stop')
    assert.equal(chunks.find((chunk) => chunk.type === 'text-delta')?.text, 'The repo is a Harness plugin.')
  })

  it('hands Harness tool calls back to the loop and continues after the result', async () => {
    const sdk = fakeHarnessSdk(async function* ({ customTools }) {
      const pending = customTools.read_file.execute({ path: 'README.md' }, { toolCallId: 'call-1' })
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: 'Checking the file.' }] },
      }
      const result = await pending
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: `File said: ${result.content[0].text}` }] },
      }
    })
    const sessions = new HarnessSessionStore(sdk)
    const adapter = new CursorLlmAdapter({
      sessions,
      listModels: async () => [],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })
    const tools = [{ name: 'read_file', description: 'Read a file', parameters: { type: 'object', properties: { path: { type: 'string' } } } }]

    const first = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-tools',
      messages: [user('Read README.md')],
      tools,
    }))

    assert.equal(finishOf(first)?.reason.kind, 'tool-calls')
    const call = first.find((chunk) => chunk.type === 'block-end' && chunk.block.type === 'tool-call')
    assert.equal(call.block.name, 'read_file')
    assert.equal(call.block.id, 'call-1')

    const second = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-tools',
      messages: [
        user('Read README.md'),
        {
          role: 'assistant',
          content: [
            { type: 'text', text: 'Checking the file.' },
            { type: 'tool-call', id: 'call-1', name: 'read_file', arguments: JSON.stringify({ path: 'README.md' }) },
          ],
          source: { kind: 'model', provider: 'cursor', model: 'composer-2.5' },
        },
        toolResult('call-1', 'hello from harness'),
      ],
      tools,
    }))

    assert.equal(sdk.creates.length, 1)
    assert.equal(finishOf(second)?.reason.kind, 'stop')
    assert.equal(second.find((chunk) => chunk.type === 'text-delta')?.text, 'File said: hello from harness')
  })

  it('rebuilds the Cursor session after compaction rewrites history', async () => {
    const sdk = fakeHarnessSdk(async function* ({ prompt }) {
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: prompt.includes('compacted') ? 'continued after compaction' : 'first answer' }] },
      }
    })
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-compact',
      messages: [user('Write a long plan'), assistantText('first answer')],
    }))

    const compacted = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-compact',
      messages: [user('compacted summary of the earlier plan')],
    }))

    assert.equal(sdk.creates.length, 2)
    assert.equal(finishOf(compacted)?.reason.kind, 'stop')
    assert.equal(compacted.find((chunk) => chunk.type === 'text-delta')?.text, 'continued after compaction')
  })

  it('keeps auxiliary calls off the session agent', async () => {
    const sdk = fakeHarnessSdk(async function* () {
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: 'ok' }] },
      }
    })
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-aux',
      messages: [user('hello')],
    }))
    await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-aux',
      purpose: 'compaction',
      messages: [user('summarize the conversation')],
    }))

    assert.equal(sdk.creates.length, 2)
  })

  it('runs separate Harness sessions in parallel without sharing agents', async () => {
    const sdk = fakeHarnessSdk(async function* ({ prompt }) {
      await new Promise((resolve) => setTimeout(resolve, 40))
      const label = prompt.includes('alpha') ? 'alpha-done' : 'beta-done'
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: label }] },
      }
    })
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    const [alpha, beta] = await Promise.all([
      collect(adapter.stream({
        provider: 'cursor',
        model: 'composer-2.5',
        sessionId: 'session-alpha',
        messages: [user('alpha task')],
      })),
      collect(adapter.stream({
        provider: 'cursor',
        model: 'composer-2.5',
        sessionId: 'session-beta',
        messages: [user('beta task')],
      })),
    ])

    assert.equal(sdk.creates.length, 2)
    assert.equal(finishOf(alpha)?.reason.kind, 'stop')
    assert.equal(finishOf(beta)?.reason.kind, 'stop')
    assert.equal(alpha.find((chunk) => chunk.type === 'text-delta')?.text, 'alpha-done')
    assert.equal(beta.find((chunk) => chunk.type === 'text-delta')?.text, 'beta-done')
  })

  it('keeps one session agent across sequential turns after a parallel neighbor finishes', async () => {
    const sdk = fakeHarnessSdk(async function* ({ prompt }) {
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: prompt.includes('follow') ? 'second' : 'first' }] },
      }
    })
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    const first = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-keep',
      messages: [user('start')],
    }))
    const second = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-keep',
      messages: [user('start'), assistantText('first'), user('follow up')],
    }))

    assert.equal(finishOf(first)?.reason.kind, 'stop')
    assert.equal(finishOf(second)?.reason.kind, 'stop')
    assert.equal(sdk.creates.length, 1)
    assert.equal(second.find((chunk) => chunk.type === 'text-delta')?.text, 'second')
  })

  it('gives parallel one-shot calls their own agents', async () => {
    const sdk = fakeHarnessSdk(async function* () {
      await new Promise((resolve) => setTimeout(resolve, 20))
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: 'ok' }] },
      }
    })
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    await Promise.all([
      collect(adapter.stream({
        provider: 'cursor',
        model: 'composer-2.5',
        messages: [user('same opening')],
      })),
      collect(adapter.stream({
        provider: 'cursor',
        model: 'composer-2.5',
        messages: [user('same opening')],
      })),
    ])

    assert.equal(sdk.creates.length, 2)
  })

  it('keeps a listed model selectable after a later catalog refresh fails', async () => {
    let calls = 0
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(fakeHarnessSdk(async function* () {})),
      listModels: async () => {
        calls += 1
        if (calls > 1) throw new Error('list failed')
        return [{
          id: 'glm-5p3-flash',
          displayName: 'GLM 5.3 Flash',
          variants: [{
            params: [{ id: 'reasoning', value: 'max' }],
            displayName: 'GLM 5.3 Flash Max',
            isDefault: true,
          }],
        }]
      },
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: false,
      defaultModel: 'composer-2.5',
    })

    const first = await adapter.listModels('cursor')
    const second = await adapter.listModels('cursor')
    assert.equal(first.some((model) => model.id === 'glm-5p3-flash' && model.name === 'GLM 5.3 Flash'), true)
    assert.equal(second.some((model) => model.id === 'glm-5p3-flash'), true)
  })

  it('offers reasoning, context, and fast choices from the Cursor model list', async () => {
    const sdk = fakeHarnessSdk(async function* () {
      yield { type: 'assistant', text: 'ok' }
    })
    const choices = { context: '1m', fast: 'true' }
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [{
        id: 'gpt-5.4',
        displayName: 'GPT-5.4',
        parameters: [
          { id: 'context', displayName: 'Context', values: [{ value: '272k', displayName: '272K' }, { value: '1m', displayName: '1M' }] },
          { id: 'reasoning', displayName: 'Reasoning', values: [{ value: 'low', displayName: 'Low' }, { value: 'high', displayName: 'High' }] },
          { id: 'fast', displayName: 'Fast', values: [{ value: 'false' }, { value: 'true', displayName: 'Fast' }] },
        ],
        variants: [{
          params: [
            { id: 'context', value: '272k' },
            { id: 'reasoning', value: 'high' },
            { id: 'fast', value: 'false' },
          ],
          displayName: 'GPT-5.4',
          isDefault: true,
        }],
      }],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: false,
      defaultModel: 'gpt-5.4',
      modelChoices: () => choices,
    })

    const resolved = await adapter.resolveModel('cursor', 'gpt-5.4')
    assert.deepEqual(resolved.reasoning.efforts.map((effort) => effort.id), ['low', 'high'])
    assert.equal(resolved.reasoning.defaultEffort, 'high')
    assert.equal(resolved.context.contextWindow, 1_000_000)

    await collect(adapter.stream({
      provider: 'cursor',
      model: 'gpt-5.4',
      reasoningEffort: 'low',
      sessionId: 'session-1',
      messages: [user('hello')],
    }))
    assert.deepEqual(sdk.creates[0].model, {
      id: 'gpt-5.4',
      params: [
        { id: 'context', value: '1m' },
        { id: 'reasoning', value: 'low' },
        { id: 'fast', value: 'true' },
      ],
    })
  })

  it('advertises reasoning_effort levels from the Cursor model list', async () => {
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(fakeHarnessSdk(async function* () {
        yield { type: 'assistant', text: 'ok' }
      })),
      listModels: async () => [{
        id: 'grok-4.7',
        displayName: 'Grok 4.7',
        parameters: [
          { id: 'reasoning_effort', displayName: 'Effort', values: [
            { value: 'low', displayName: 'Low' },
            { value: 'high', displayName: 'High' },
          ] },
        ],
        variants: [{
          params: [{ id: 'reasoning_effort', value: 'high' }],
          displayName: 'Grok 4.7',
          isDefault: true,
        }],
      }],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: false,
      defaultModel: 'grok-4.7',
    })
    const resolved = await adapter.resolveModel('cursor', 'grok-4.7')
    assert.deepEqual(resolved.reasoning.efforts.map((effort) => effort.id), ['low', 'high'])
    assert.equal(resolved.reasoning.defaultEffort, 'high')
  })

  it('advertises a context window so a model switch can compact', async () => {
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(fakeHarnessSdk(async function* () {})),
      listModels: async () => [{ id: 'glm-5p3-flash', displayName: 'GLM 5.3 Flash' }],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: false,
      defaultModel: 'composer-2.5',
      contextWindow: 200_000,
    })

    const resolved = await adapter.resolveModel('cursor', 'glm-5p3-flash')
    assert.equal(resolved.context?.contextWindow, 200_000)
  })

  it('retries a local turn without the Cursor sandbox when sandboxing is unsupported', async () => {
    const sdk = fakeHarnessSdk(async function* () {
      yield {
        type: 'assistant',
        agent_id: 'agent-1',
        run_id: 'run-1',
        message: { role: 'assistant', content: [{ type: 'text', text: 'Ran without the sandbox.' }] },
      }
    })
    const create = sdk.create.bind(sdk)
    sdk.create = async (options) => {
      if (options.local?.sandboxOptions?.enabled) {
        sdk.creates.push(options)
        throw new Error('Local SDK sandboxing was requested, but sandboxing is not supported in this environment.')
      }
      return create(options)
    }
    const adapter = new CursorLlmAdapter({
      sessions: new HarnessSessionStore(sdk),
      listModels: async () => [{ id: 'composer-2.5', displayName: 'Composer 2.5' }],
      resolveApiKey: async () => 'test-key',
      cwdFor: () => process.cwd(),
      sandbox: true,
      defaultModel: 'composer-2.5',
    })

    const chunks = await collect(adapter.stream({
      provider: 'cursor',
      model: 'composer-2.5',
      sessionId: 'session-sandbox',
      messages: [user('Continue')],
    }))

    assert.equal(sdk.creates.length, 2)
    assert.equal(sdk.creates[0].local.sandboxOptions.enabled, true)
    assert.equal(sdk.creates[1].local.sandboxOptions.enabled, false)
    assert.equal(finishOf(chunks)?.reason.kind, 'stop')
  })
})

describe('client registration', () => {
  it('loads under the package name and registers the Models and Plugins cards', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
    const client = readFileSync(new URL('../client.js', import.meta.url), 'utf8')
    assert.equal(manifest.files.includes('client.js'), true)
    assert.match(client, new RegExp(`id: '${manifest.name}'`))
    assert.match(client, /key: 'kh-cursor-plugin'/)
    assert.match(client, new RegExp(`key: '${manifest.name}#kh-cursor-plugin'`))
    assert.match(client, new RegExp(`key: '${manifest.name}'`))
    assert.match(client, /Default model/)
    assert.match(client, /h\('select'/)
    assert.match(client, /role: 'listbox'/)
    assert.match(client, /provider === cursorProviderId\(\)/)
    assert.match(client, /modelDirectories/)
    assert.match(client, /addEventListener\('focus'/)
    assert.match(client, /conversation\.input\.model\.options/)
    assert.match(client, /conversation\.input\.model\.pane/)
    assert.match(client, /role: 'switch'/)
    assert.match(client, /kh-cursor-plugin-context/)
    assert.ok(client.indexOf("key: 'context'") < client.indexOf("key: 'fast'"))
    assert.match(client, /model-options/)
  })
})
