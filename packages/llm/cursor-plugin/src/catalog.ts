import type { ModelParameterValue, SDKModel } from '@cursor/sdk'

/** One Cursor model the Harness catalog and the settings list can offer. */
export interface CursorCatalogModel {
  id: string
  name: string
  aliases: string[]
  params: ModelParameterValue[]
}

const FALLBACK_MODELS: CursorCatalogModel[] = [
  { id: 'composer-2.5', name: 'Composer 2.5', aliases: [], params: [] },
  { id: 'composer-2', name: 'Composer 2', aliases: [], params: [] },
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
    })
  }
  return models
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
    return [{ id: defaultModel, name: defaultModel, aliases: [], params: [] }, ...models]
  }

  /**
   * Resolve a Harness model id to the Cursor selection, including default variant params.
   * @param models - catalog rows from {@link models}.
   * @param model - model id, alias, or display name requested by the session.
   * @returns the Cursor model id and default variant params when the catalog has them.
   */
  selection(models: readonly CursorCatalogModel[], model: string): { id: string; params?: ModelParameterValue[] } {
    const match = models.find(entry => entry.id === model || entry.aliases.includes(model) || entry.name === model)
    if (!match) return { id: model }
    if (match.params.length === 0) return { id: match.id }
    return { id: match.id, params: match.params }
  }

  private currentModels(listed: CursorCatalogModel[], defaultModel: string): CursorCatalogModel[] {
    if (listed.length) return listed
    if (this.cached) return this.cached
    const fallback = [...FALLBACK_MODELS]
    if (fallback.some(model => model.id === defaultModel)) return fallback
    return [{ id: defaultModel, name: defaultModel, aliases: [], params: [] }, ...fallback]
  }
}
