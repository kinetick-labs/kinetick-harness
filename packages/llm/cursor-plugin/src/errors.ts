const SECRET_PATTERNS = [
  /\b(?:cursor|crsr|grok)_[A-Z0-9._-]{8,}\b/gi,
  /\bBearer\s+[A-Z0-9._\-+=/]{8,}/gi,
  /\b(?:api[_-]?key|token|secret|password)\s*[:=]\s*\S+/gi,
]

export class CursorAgentsError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(redactSecrets(message))
    this.name = 'CursorAgentsError'
    this.code = code
  }
}

export function redactSecrets(value: string): string {
  let next = value
  for (const pattern of SECRET_PATTERNS) {
    next = next.replace(pattern, '[redacted]')
  }
  return next
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return redactSecrets(error.message)
  return redactSecrets(String(error))
}

export function throwIfAborted(signal: AbortSignal): void {
  if (!signal.aborted) return
  const reason: unknown = signal.reason
  if (reason instanceof Error) throw reason
  const error = new Error('The Cursor agent call was cancelled.')
  error.name = 'AbortError'
  throw error
}
