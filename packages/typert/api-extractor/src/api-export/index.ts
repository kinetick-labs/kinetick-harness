/** Repository-relative entry paths owned by the Host and Client business declarations. */
import type { TypertFace } from '@kinetick-labs/kh-typert-generator'

const directory = 'packages/typert/api-extractor/src/api-export'

/** Each path must be a source of its own face's TypeScript project. */
export const API_EXPORT_ENTRIES: Readonly<Record<TypertFace, string>> = {
  host: `${directory}/host.ts`,
  client: `${directory}/client.ts`,
}
