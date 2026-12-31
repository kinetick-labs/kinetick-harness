import { LlmAdapter, LlmError, ReasoningEffortId, type GenerateOptions, type LlmModelInfo, type LlmResolvedModelInfo, type StreamChunk } from '@kinetick-labs/kh-llm'
import type { SDKModel } from '@cursor/sdk'
import { contextTokens, CursorModelCatalog, effortParameter, namedParameter, type CursorCatalogModel, type CursorModelChoices } from './catalog.ts'
import { HarnessSessionStore, sessionKeyFor } from './harness-session.ts'
import { ChunkQueue, Reply } from './reply.ts'
import { readRequest } from './transcript.ts'

/** Harness provider route registered by the Cursor plugin. */
export const PROVIDER_ID = 'cursor'

/** Dependencies the Cursor model adapter reads for each request. */
export interface CursorAdapterDeps {
  sessions: HarnessSessionStore
  listModels: () => Promise<SDKModel[]>
  catalog?: CursorModelCatalog
  resolveApiKey: () => Promise<string | undefined>
  cwdFor: (sessionId: string | undefined) => string
  sandbox: boolean | (() => boolean)
  defaultModel: string | (() => string)
  contextWindow?: number | (() => number)
  /** Saved context and fast choices for one session and model. */
  modelChoices?: (sessionId: string | undefined, model: string) => CursorModelChoices
}

/** Cursor model provider backed by one SDK agent per Harness session. */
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
    const models = await this.catalog.models(this.defaultModel())
    const match = this.catalog.find(models, model)
    const reasoning = match ? reasoningInfo(match) : undefined
    return {
      provider,
      id: model,
      name: match?.name ?? model,
      inputModalities: ['text'],
      systemPromptUpdate: 'in-history',
      context: { contextWindow: this.contextWindow(match) },
      ...reasoning === undefined ? {} : { reasoning },
    }
  }

  override async *stream(options: GenerateOptions<string>): AsyncIterable<StreamChunk> {
    if (options.stop?.length) {
      throw new LlmError('Cursor does not support stop sequences', 'UNSUPPORTED_OPTION')
    }

    const transcript = readRequest(options)
    const queue = new ChunkQueue()
    const reply = new Reply(queue)
    const requested = options.model || this.defaultModel()
    const models = await this.catalog.models(this.defaultModel())
    const sessionId = typeof options.sessionId === 'string' ? options.sessionId : undefined
    const match = this.catalog.find(models, requested)
    const choices = this.deps.modelChoices?.(sessionId, match?.id ?? requested) ?? {}
    const selection = this.catalog.selection(models, requested, {
      ...choices,
      ...options.reasoningEffort === undefined ? {} : { effort: options.reasoningEffort },
    })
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

  private contextWindow(model: CursorCatalogModel | undefined): number {
    const configured = this.deps.contextWindow
    const fallback = typeof configured === 'function' ? configured() : configured ?? 200_000
    if (!Number.isInteger(fallback) || fallback <= 0) {
      throw new LlmError('Cursor contextWindow must be a positive integer', 'INVALID_CONFIG')
    }
    if (!model || !namedParameter(model, 'context')) return fallback
    const chosen = this.deps.modelChoices?.(undefined, model.id)?.context
      ?? model.params.find(param => param.id === 'context')?.value
    const tokens = chosen === undefined ? undefined : contextTokens(chosen)
    return tokens ?? fallback
  }
}

function reasoningInfo(model: CursorCatalogModel): LlmResolvedModelInfo['reasoning'] {
  const parameter = effortParameter(model)
  if (!parameter) return undefined
  const selected = model.params.find(param => param.id === parameter.id)?.value
  const defaultEffort = parameter.values.some(value => value.value === selected) ? selected : undefined
  return {
    efforts: parameter.values.map(value => ({
      id: ReasoningEffortId(value.value),
      name: value.displayName?.trim() || value.value,
    })),
    ...defaultEffort === undefined ? {} : { defaultEffort: ReasoningEffortId(defaultEffort) },
  }
}
