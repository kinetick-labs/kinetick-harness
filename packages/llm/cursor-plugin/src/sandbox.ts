/**
 * Report whether a Cursor SDK failure means local sandboxing cannot run here.
 * @param error - thrown value or run error message.
 * @returns true when the SDK refused the turn because sandboxing is unsupported.
 */
export function sandboxUnsupported(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return message.includes('sandboxing is not supported')
}
