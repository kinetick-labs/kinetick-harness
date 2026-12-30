import { LlmAdapter, LlmError, type GenerateOptions, type LlmModelInfo, type LlmResolvedModelInfo, type StreamChunk } from '@kinetick-labs/kh-llm'
import type { SDKModel } from '@cursor/sdk'
import { HarnessSessionStore, sessionKeyFor } from './harness-session.ts'
import { ChunkQueue, Reply } from './reply.ts'
import { readRequest } from './transcript.ts'

export const PROVIDER_ID = 'cursor'

const FALLBACK_MODELS: Array<{ id: string; name: string }> = [
  { id: 'composer-2.5', name: 'Composer 2.5' },
  { id: 'composer-2', name: 'Composer 2' },
]

export interface CursorAdapterDeps {
  sessions: HarnessSessionStore
  listModels: () => Promise<SDKModel[]>
  resolveApiKey: () => Promise<string | undefined>
  cwdFor: (sessionId: string | undefined) => string
  sandbox: boolean | (() => boolean)
  defaultModel: string | (() => string)
}

export class CursorLlmAdapter extends LlmAdapter {
  constructor(private readonly deps: CursorAdapterDeps) {
    super()
  }

  override providerInfo(provider: string) {
    return { id: provider, name: 'Cursor' }
  }

  override async listModels(provider: string): Promise<readonly LlmModelInfo[]> {
    const models = await this.models()
    return models.map(model => ({
      provider,
      id: model.id,
      name: model.name,
      inputModalities: ['text'],
    }))
  }

  override async resolveModel(provider: string, model: string): Promise<LlmResolvedModelInfo> {
    const models = await this.models()
    const match = models.find(entry => entry.id === model)
    return {
      provider,
      id: model,
      name: match?.name ?? model,
      inputModalities: ['text'],
      systemPromptUpdate: 'in-history',
    }
  }

  override async *stream(options: GenerateOptions<string>): AsyncIterable<StreamChunk> {
    if (options.stop?.length) {
      throw new LlmError('Cursor does not support stop sequences', 'UNSUPPORTED_OPTION')
    }

    const transcript = readRequest(options)
    const sessionId = typeof options.sessionId === 'string' ? options.sessionId : undefined
    const queue = new ChunkQueue()
    const reply = new Reply(queue)
    void this.deps.sessions.runTurn({
      model: options.model || this.defaultModel(),
      transcript,
      apiKey: await this.deps.resolveApiKey(),
      sessionKey: sessionKeyFor(sessionId, transcript, options.purpose),
      cwd: this.deps.cwdFor(sessionId),
      sandbox: this.sandboxEnabled(),
      signal: options.signal,
      reply,
    })
    yield* queue
  }

  private async models(): Promise<Array<{ id: string; name: string }>> {
    let listed: Array<{ id: string; displayName?: string }> = []
    try {
      listed = await this.deps.listModels()
    } catch (error) {
      void error /* catalog is advisory */
    }
    if (listed.length) {
      return listed.map(model => ({
        id: model.id,
        name: model.displayName || model.id,
      }))
    }
    const fallback = [...FALLBACK_MODELS]
    const fallbackModel = this.defaultModel()
    if (!fallback.some(model => model.id === fallbackModel)) {
      fallback.unshift({ id: fallbackModel, name: fallbackModel })
    }
    return fallback
  }

  private defaultModel(): string {
    return typeof this.deps.defaultModel === 'function' ? this.deps.defaultModel() : this.deps.defaultModel
  }

  private sandboxEnabled(): boolean {
    return typeof this.deps.sandbox === 'function' ? this.deps.sandbox() : this.deps.sandbox
  }
}
