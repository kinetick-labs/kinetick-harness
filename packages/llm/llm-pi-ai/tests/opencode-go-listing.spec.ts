import { describe, expect, it } from 'vitest'
import { catalogModels } from '../src/catalog.ts'
import { mergeOpenCodeGoModels, parseOpenCodeGoListing } from '../src/opencode-go-listing.ts'

describe('OpenCode Go listing', () => {
  it('keeps installed metadata and adds a model the catalog does not list', () => {
    const listed = parseOpenCodeGoListing({
      data: [
        {
          id: 'glm-5.3-flash',
          type: 'chat',
          name: 'GLM-5.3-Flash',
          recommended_api: 'chat-completions',
          api: { 'chat-completions': { base_url: 'https://opencode.ai/inference/go/openai/v1' } },
          limit: { context: 1_000_000, output: 131072 },
          modalities: { input: ['text', 'image'] },
          capabilities: { reasoning: { supported: true, effort: ['low', 'high', 'max'] } },
        },
        {
          id: 'kimi-k3.2-flash',
          type: 'chat',
          name: 'Kimi K3.2 Flash',
          recommended_api: 'chat-completions',
          api: { 'chat-completions': { base_url: 'https://opencode.ai/inference/go/openai/v1' } },
          limit: { context: 1_048_576, output: 1_048_576 },
          modalities: { input: ['text'] },
          capabilities: { reasoning: { supported: true, effort: ['low', 'high'] } },
        },
        { id: 'embed', type: 'embeddings', recommended_api: 'embeddings' },
      ],
    })
    const installed = [...catalogModels('opencode-go').values()]
    const merged = mergeOpenCodeGoModels(installed, listed)
    expect(merged.map(model => model.id)).toEqual(['glm-5.3-flash', 'kimi-k3.2-flash'])
    expect(merged[0]?.api).toBe(installed.find(model => model.id === 'glm-5.3-flash')?.api)
    expect(merged[1]?.baseUrl).toBe('https://opencode.ai/inference/go/openai/v1')
    expect(merged[1]?.contextWindow).toBe(1_048_576)
    expect(merged[1]?.reasoning).toBe(true)
  })
})
