const SECRET_PATTERNS = [
  /\b(?:cursor|crsr|grok)_[A-Z0-9._-]{8,}\b/gi,
  /\bBearer\s+[A-Z0-9._\-+=/]{8,}/gi,
  /\b(?:api[_-]?key|token|secret|password)\s*[:=]\s*\S+/gi,
]

/** Plugin error with a stable code and a redacted message. */
export class CursorAgentsError extends Error {
  /** Stable error code returned to the caller. */
  readonly code: string

  constructor(code: string, message: string) {
    super(redactSecrets(message))
    this.name = 'CursorAgentsError'
    this.code = code
  }
}

/**
 * Replace credential-like substrings with a redaction marker.
 * @param value - text that may contain a secret.
 * @returns the redacted text.
 */
export function redactSecrets(value: string): string {
  let next = value
  for (const pattern of SECRET_PATTERNS) {
    next = next.replace(pattern, '[redacted]')
  }
  return next
}

/**
 * Render an unknown failure as a redacted message.
 * @param error - thrown value.
 * @returns the redacted message.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof Error) return redactSecrets(error.message)
  return redactSecrets(String(error))
}

/**
 * Throw when the caller has cancelled the operation.
 * @param signal - cancellation signal.
 */
export function throwIfAborted(signal: AbortSignal): void {
  if (!signal.aborted) return
  const reason: unknown = signal.reason
  if (reason instanceof Error) throw reason
  const error = new Error('The Cursor agent call was cancelled.')
  error.name = 'AbortError'
  throw error
}
