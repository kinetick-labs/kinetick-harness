/**
 * Durable tool-registry vocabulary shared with type-only consumers.
 *
 * @module @kinetick-labs/kh-tools/types
 */

declare module '@kinetick-labs/kh-llm/types' {
  interface MessageSourceMap {
    /** Tool availability changes supplied by the tool registry. */
    'tool-registry': { kind: 'tool-registry' }
  }
}

export {}
