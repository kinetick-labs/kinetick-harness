import type { ModelParameterDefinition, ModelParameterValue, SDKModel } from '@cursor/sdk'

/** One Cursor model the Harness catalog and the settings list can offer. */
export interface CursorCatalogModel {
  id: string
  name: string
  aliases: string[]
  params: ModelParameterValue[]
  parameters: ModelParameterDefinition[]
}

/** Parameter ids Cursor uses for the selectable reasoning level. */
const EFFORT_PARAMETER_IDS = ['effort', 'reasoning', 'reasoning_effort'] as const

/** Chosen context size and fast mode for one Cursor model. */
export interface CursorModelChoices {
  context?: string
  fast?: string
}

const FALLBACK_MODELS: CursorCatalogModel[] = [
  { id: 'composer-2.5', name: 'Composer 2.5', aliases: [], params: [], parameters: [] },
  { id: 'composer-2', name: 'Composer 2', aliases: [], params: [], parameters: [] },
]

/**
 * Keep Cursor models with a usable id, the first row for a repeated id, and the default variant params.
 * @param listed - SDK model list, or a missing list when the SDK returns no items.
 * @returns catalog rows in SDK order.
 */
export function normalizeCursorModels(listed: readonly SDKModel[] | undefined): CursorCatalogModel[] {
  if (!listed) return []
  const models: CursorCatalogModel[] = []
  const seen = new Set<string>()
  for (const model of listed) {
    const id = typeof model.id === 'string' ? model.id.trim() : ''
    if (!id || seen.has(id)) continue
    seen.add(id)
    const variant = model.variants?.find(entry => entry.isDefault === true) ?? model.variants?.[0]
    const displayName = typeof model.displayName === 'string' ? model.displayName.trim() : ''
    models.push({
      id,
      name: displayName || id,
      aliases: model.aliases ?? [],
      params: variant?.params ?? [],
      parameters: model.parameters ?? [],
    })
  }
  return models
}

/**
 * Reasoning parameter Cursor publishes for one model, when the model offers levels.
 * @param model - catalog row.
 * @returns the effort, reasoning, or reasoning_effort parameter, or undefined when the model has none.
 */
export function effortParameter(model: CursorCatalogModel): ModelParameterDefinition | undefined {
  for (const id of EFFORT_PARAMETER_IDS) {
    const parameter = model.parameters.find(entry => entry.id === id && entry.values.length > 0)
    if (parameter) return parameter
  }
  return undefined
}

/**
 * One named Cursor parameter with at least one value.
 * @param model - catalog row.
 * @param id - parameter id, such as `context` or `fast`.
 * @returns the parameter when the model publishes it.
 */
export function namedParameter(model: CursorCatalogModel, id: string): ModelParameterDefinition | undefined {
  return model.parameters.find(entry => entry.id === id && entry.values.length > 0)
}

/**
 * Context capacity encoded in a Cursor context parameter value.
 * @param value - SDK value such as `272k`, `1m`, or a token count.
 * @returns token count, or undefined when the value is not a size.
 */
export function contextTokens(value: string): number | undefined {
  const trimmed = value.trim().toLowerCase()
  const match = /^(\d+(?:\.\d+)?)([km])?$/.exec(trimmed)
  if (!match) return undefined
  const amount = Number(match[1])
  if (!Number.isFinite(amount) || amount <= 0) return undefined
  const scale = match[2] === 'm' ? 1_000_000 : match[2] === 'k' ? 1_000 : 1
  const tokens = Math.round(amount * scale)
  return tokens > 0 ? tokens : undefined
}

/**
 * Cursor model list shared by the provider catalog and the settings form.
 * A failed refresh keeps the last successful list so a model the picker just showed stays selectable.
 */
export class CursorModelCatalog {
  private cached: CursorCatalogModel[] | undefined

  /**
   * @param listModels - loads the current Cursor model list for the configured key.
   */
  constructor(private readonly listModels: () => Promise<readonly SDKModel[] | undefined>) {}

  /**
   * Return the models to advertise, including `defaultModel` when the list omits it.
   * @param defaultModel - saved default model id.
   * @returns catalog rows for the picker and the settings list.
   */
  async models(defaultModel: string): Promise<CursorCatalogModel[]> {
    let listed: CursorCatalogModel[] = []
    try {
      listed = normalizeCursorModels(await this.listModels())
    } catch (error) {
      void error /* A failed refresh keeps the last successful catalog. */
    }
    if (listed.length) this.cached = listed
    const models = this.currentModels(listed, defaultModel)
    if (models.some(model => model.id === defaultModel || model.aliases.includes(defaultModel))) return models
    return [{ id: defaultModel, name: defaultModel, aliases: [], params: [], parameters: [] }, ...models]
  }

  /**
   * Find one catalog row by id, alias, or display name.
   * @param models - catalog rows from {@link models}.
   * @param model - requested model id, alias, or display name.
   * @returns the matching row.
   */
  find(models: readonly CursorCatalogModel[], model: string): CursorCatalogModel | undefined {
    return models.find(entry => entry.id === model || entry.aliases.includes(model) || entry.name === model)
  }

  /**
   * Resolve a Harness model id to the Cursor selection, including default variant params.
   * @param models - catalog rows from {@link models}.
   * @param model - model id, alias, or display name requested by the session.
   * @param choices - effort, context, and fast values selected for this request.
   * @returns the Cursor model id and the params to send.
   */
  selection(
    models: readonly CursorCatalogModel[],
    model: string,
    choices: CursorModelChoices & { effort?: string } = {},
  ): { id: string; params?: ModelParameterValue[] } {
    const match = this.find(models, model)
    if (!match) return { id: model }
    const params = match.params.map(param => ({ ...param }))
    const effort = effortParameter(match)
    if (effort && choices.effort && effort.values.some(value => value.value === choices.effort)) {
      replaceParam(params, effort.id, choices.effort)
    }
    const context = namedParameter(match, 'context')
    if (context && choices.context && context.values.some(value => value.value === choices.context)) {
      replaceParam(params, 'context', choices.context)
    }
    const fast = namedParameter(match, 'fast')
    if (fast && choices.fast && fast.values.some(value => value.value === choices.fast)) {
      replaceParam(params, 'fast', choices.fast)
    }
    if (params.length === 0) return { id: match.id }
    return { id: match.id, params }
  }

  private currentModels(listed: CursorCatalogModel[], defaultModel: string): CursorCatalogModel[] {
    if (listed.length) return listed
    if (this.cached) return this.cached
    const fallback = [...FALLBACK_MODELS]
    if (fallback.some(model => model.id === defaultModel)) return fallback
    return [{ id: defaultModel, name: defaultModel, aliases: [], params: [], parameters: [] }, ...fallback]
  }
}

function replaceParam(params: ModelParameterValue[], id: string, value: string): void {
  const index = params.findIndex(param => param.id === id)
  if (index === -1) params.push({ id, value })
  else params[index] = { id, value }
}
