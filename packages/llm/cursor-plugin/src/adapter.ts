import { LlmAdapter, LlmError, type GenerateOptions, type LlmModelInfo, type LlmResolvedModelInfo, type StreamChunk } from '@kinetick-labs/kh-llm'
import type { SDKModel } from '@cursor/sdk'
import { CursorModelCatalog } from './catalog.ts'
import { HarnessSessionStore, sessionKeyFor } from './harness-session.ts'
import { ChunkQueue, Reply } from './reply.ts'
import { readRequest } from './transcript.ts'

export const PROVIDER_ID = 'cursor'

export interface CursorAdapterDeps {
  sessions: HarnessSessionStore
  listModels: () => Promise<SDKModel[]>
  catalog?: CursorModelCatalog
  resolveApiKey: () => Promise<string | undefined>
  cwdFor: (sessionId: string | undefined) => string
  sandbox: boolean | (() => boolean)
  defaultModel: string | (() => string)
  contextWindow?: number | (() => number)
}

export class CursorLlmAdapter extends LlmAdapter {
  private readonly catalog: CursorModelCatalog

  constructor(private readonly deps: CursorAdapterDeps) {
    super()
    this.catalog = deps.catalog ?? new CursorModelCatalog(deps.listModels)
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
      context: { contextWindow: this.contextWindow() },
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
    const requested = options.model || this.defaultModel()
    const models = await this.catalog.models(this.defaultModel())
    const selection = this.catalog.selection(models, requested)
    void this.deps.sessions.runTurn({
      model: selection.id,
      modelParams: selection.params,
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
    const models = await this.catalog.models(this.defaultModel())
    return models.map(model => ({ id: model.id, name: model.name }))
  }

  private defaultModel(): string {
    return typeof this.deps.defaultModel === 'function' ? this.deps.defaultModel() : this.deps.defaultModel
  }

  private sandboxEnabled(): boolean {
    return typeof this.deps.sandbox === 'function' ? this.deps.sandbox() : this.deps.sandbox
  }

  private contextWindow(): number {
    const configured = this.deps.contextWindow
    const value = typeof configured === 'function' ? configured() : configured ?? 200_000
    if (!Number.isInteger(value) || value <= 0) {
      throw new LlmError('Cursor contextWindow must be a positive integer', 'INVALID_CONFIG')
    }
    return value
  }
}
