import { afterEach, describe, expect, it, vi } from 'vitest'
import { bundledOfficialPreviews, officialPreviewFile, type OfficialPreviewMap } from '../src/client/official-previews.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('official preview convention lookup', () => {
  it('returns an empty map when the build-time define is absent and reads it when present', () => {
    expect(bundledOfficialPreviews()).toEqual({})
    const map: OfficialPreviewMap = { '@kinetick-labs/kh-experimental-forge-bundle': { default: true } }
    vi.stubGlobal('__KH_OFFICIAL_PREVIEWS__', map)
    expect(bundledOfficialPreviews()).toEqual(map)
  })

  it('selects the default preview and rejects empty or unknown entries', () => {
    const previews: OfficialPreviewMap = {
      '@kinetick-labs/kh-default': { default: true },
      '@kinetick-labs/kh-empty': {},
    }
    expect(officialPreviewFile('@kinetick-labs/kh-default', previews)).toBe('preview.svg')
    expect(officialPreviewFile('@kinetick-labs/kh-empty', previews)).toBeUndefined()
    expect(officialPreviewFile('@kinetick-labs/kh-unknown', previews)).toBeUndefined()
  })
})
