/** Live OpenCode Go model listing merged onto the installed pi-ai catalog. */

import type { Api, Model, ModelThinkingLevel } from '@earendil-works/pi-ai'
import { catalogModels } from './catalog.ts'
import { buildProvider } from './provider.ts'
import type { ResolvedPiAiProviderProfile } from './config.ts'

/** Public Go catalog. A key is optional; without one the response is the public list. */
export const OPENCODE_GO_MODELS_URL = 'https://opencode.ai/inference/go/v1/models'

const GO_PROVIDER = 'opencode-go'

const API_BY_RECOMMENDED: Readonly<Record<string, Api>> = {
  'chat-completions': 'openai-completions',
  responses: 'openai-responses',
  messages: 'anthropic-messages',
  'generate-content': 'google-generative-ai',
}

const THINKING_LEVELS: readonly ModelThinkingLevel[] = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max']

/** One chat model from the Go listing, reduced to the fields a route needs. */
export interface OpenCodeGoListedModel {
  id: string
  name: string
  api: Api
  baseUrl: string
  contextWindow: number
  maxTokens: number
  input: Array<'text' | 'image'>
  reasoning: boolean
  efforts: readonly string[]
}

/**
 * Read chat models from a Go `/models` response.
 * @param body - parsed JSON body.
 * @returns listed chat models in response order.
 */
export function parseOpenCodeGoListing(body: unknown): OpenCodeGoListedModel[] {
  if (!body || typeof body !== 'object' || !Array.isArray((body as { data?: unknown }).data)) {
    throw new Error('llm-pi-ai: OpenCode Go model listing is not a model list')
  }
  const models: OpenCodeGoListedModel[] = []
  const seen = new Set<string>()
  for (const entry of (body as { data: unknown[] }).data) {
    const listed = readListedModel(entry)
    if (!listed || seen.has(listed.id)) continue
    seen.add(listed.id)
    models.push(listed)
  }
  if (models.length === 0) throw new Error('llm-pi-ai: OpenCode Go model listing contains no chat models')
  return models
}

/**
 * Fetch the public Go model listing.
 * @param timeoutMs - request deadline.
 * @param signal - optional caller cancellation.
 * @returns listed chat models.
 */
export async function fetchOpenCodeGoListing(timeoutMs: number, signal?: AbortSignal): Promise<OpenCodeGoListedModel[]> {
  const timeout = AbortSignal.timeout(timeoutMs)
  const response = await fetch(OPENCODE_GO_MODELS_URL, {
    headers: { accept: 'application/json' },
    signal: signal === undefined ? timeout : AbortSignal.any([signal, timeout]),
  })
  if (!response.ok) throw new Error(`llm-pi-ai: OpenCode Go model listing failed with HTTP ${response.status}`)
  return parseOpenCodeGoListing(await response.json())
}

/**
 * Replace the installed OpenCode Go catalog with the live listing.
 * Known ids keep the installed protocol metadata. New ids are built from the listing.
 * @param installed - models the resolved profile currently serves.
 * @param listed - latest successful Go listing.
 * @returns models in listing order.
 */
export function mergeOpenCodeGoModels(
  installed: readonly Model<Api>[],
  listed: readonly OpenCodeGoListedModel[],
): Model<Api>[] {
  const known = new Map(installed.map(model => [model.id, model]))
  const bundled = catalogModels(GO_PROVIDER)
  return listed.map((entry) => {
    const base = known.get(entry.id) ?? bundled.get(entry.id)
    if (base) {
      return {
        ...base,
        name: entry.name || base.name,
        contextWindow: entry.contextWindow || base.contextWindow,
        maxTokens: entry.maxTokens || base.maxTokens,
      }
    }
    return listedModel(entry)
  })
}

/**
 * Serve the live Go listing on a route that still uses the installed catalog.
 * A profile that lists its own models keeps that list.
 * @param profiles - resolved routes.
 * @param listed - latest successful listing; undefined leaves profiles unchanged.
 * @param explicitModels - whether the raw profile replaced the catalog with its own models list.
 * @returns profiles with the Go route rebuilt when the listing applies.
 */
export function withOpenCodeGoListing(
  profiles: ReadonlyMap<string, ResolvedPiAiProviderProfile>,
  listed: readonly OpenCodeGoListedModel[] | undefined,
  explicitModels: boolean,
): ReadonlyMap<string, ResolvedPiAiProviderProfile> {
  if (listed === undefined || explicitModels) return profiles
  const profile = profiles.get(GO_PROVIDER)
  if (profile?.piProvider === undefined) return profiles
  const models = mergeOpenCodeGoModels(profile.piProvider.getModels(), listed)
  const next = new Map(profiles)
  next.set(GO_PROVIDER, {
    ...profile,
    piProvider: buildProvider({
      provider: GO_PROVIDER,
      displayName: profile.displayName,
      models,
      namesCredential: profile.apiKeyEnv !== undefined,
    }),
  })
  return next
}

function readListedModel(entry: unknown): OpenCodeGoListedModel | undefined {
  if (!entry || typeof entry !== 'object') return undefined
  const row = entry as Record<string, unknown>
  if (row.type !== undefined && row.type !== 'chat') return undefined
  const id = typeof row.id === 'string' ? row.id.trim() : ''
  if (!id) return undefined
  const recommended = typeof row.recommended_api === 'string' ? row.recommended_api : ''
  const api = API_BY_RECOMMENDED[recommended]
  if (api === undefined) return undefined
  const apiBlock = row.api && typeof row.api === 'object' ? (row.api as Record<string, unknown>)[recommended] : undefined
  const baseUrl = apiBlock && typeof apiBlock === 'object' && typeof (apiBlock as { base_url?: unknown }).base_url === 'string'
    ? (apiBlock as { base_url: string }).base_url
    : ''
  if (!baseUrl) return undefined
  const limit = row.limit && typeof row.limit === 'object' ? row.limit as Record<string, unknown> : {}
  const contextWindow = positiveInt(limit.context)
  const maxTokens = positiveInt(limit.output)
  if (contextWindow === undefined || maxTokens === undefined) return undefined
  const capabilities = row.capabilities && typeof row.capabilities === 'object' ? row.capabilities as Record<string, unknown> : {}
  const reasoning = capabilities.reasoning && typeof capabilities.reasoning === 'object'
    ? capabilities.reasoning as Record<string, unknown>
    : {}
  const efforts = Array.isArray(reasoning.effort)
    ? reasoning.effort.filter((level): level is string => typeof level === 'string')
    : []
  return {
    id,
    name: typeof row.name === 'string' && row.name.trim() ? row.name.trim() : id,
    api,
    baseUrl,
    contextWindow,
    maxTokens,
    input: listedInput(row.modalities),
    reasoning: reasoning.supported === true,
    efforts,
  }
}

function listedModel(entry: OpenCodeGoListedModel): Model<Api> {
  const efforts = entry.efforts.filter((level): level is ModelThinkingLevel => THINKING_LEVELS.includes(level as ModelThinkingLevel))
  return {
    id: entry.id,
    name: entry.name,
    api: entry.api,
    provider: GO_PROVIDER,
    baseUrl: entry.baseUrl,
    reasoning: entry.reasoning,
    input: entry.input,
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: entry.contextWindow,
    maxTokens: entry.maxTokens,
    ...entry.reasoning && efforts.length > 0 ? {
      thinkingLevelMap: Object.fromEntries(THINKING_LEVELS.map(level => [level, efforts.includes(level) ? level : null])),
    } : {},
  }
}

function listedInput(modalities: unknown): Array<'text' | 'image'> {
  const input = modalities && typeof modalities === 'object' ? (modalities as { input?: unknown }).input : undefined
  if (!Array.isArray(input)) return ['text']
  const image = input.some(item => typeof item === 'string' && item.startsWith('image'))
  return image ? ['text', 'image'] : ['text']
}

function positiveInt(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : undefined
}
