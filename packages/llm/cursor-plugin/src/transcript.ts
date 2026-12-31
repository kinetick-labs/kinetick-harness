import { createHash } from 'node:crypto'
import type { GenerateOptions, RequestMessage, ToolSchema } from '@kinetick-labs/kh-llm'

/** Tool schema forwarded in the Cursor transcript. */
export interface TranscriptTool {
  name: string
  description: string
  parameters: Record<string, unknown>
}

/** One content block in a Cursor transcript message. */
export type TranscriptBlock =
  | { type: 'text'; text: string }
  | { type: 'thinking'; thinking: string }
  | { type: 'toolCall'; id: string; name: string; arguments: Record<string, unknown> }

/** One message in the Cursor transcript. */
export interface TranscriptMessage {
  role: 'user' | 'developer' | 'assistant' | 'toolResult'
  content: TranscriptBlock[]
  toolCallId?: string | undefined
  toolName?: string | undefined
  isError?: boolean | undefined
}

/** System prompt, tools, and messages sent to a Cursor agent. */
export interface Transcript {
  systemPrompt: string
  tools: TranscriptTool[]
  messages: TranscriptMessage[]
}

const IMAGE_NOTE = '[image attachment is not forwarded to Cursor]'
const FILE_NOTE_PREFIX = '[file attachment:'

/**
 * SHA-1 hex digest of a string.
 * @param value - text to hash.
 * @returns the hex digest.
 */
export function hash(value: string): string {
  return createHash('sha1').update(value).digest('hex')
}

/**
 * Parse a JSON object, or return an empty object.
 * @param value - object or JSON text.
 * @returns the object fields.
 */
export function asObject(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return {}
    }
  }
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

/**
 * Flatten message content to text.
 * @param content - string or content blocks.
 * @returns the joined text.
 */
export function textOf(content: unknown): string {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) return ''
  const blocks: unknown[] = content
  return blocks
    .map((block) => {
      if (typeof block === 'string') return block
      if (block !== null && typeof block === 'object' && 'type' in block && block.type === 'text' && 'text' in block) {
        return typeof block.text === 'string' ? block.text : ''
      }
      return ''
    })
    .filter(Boolean)
    .join('\n')
}

function blocksFromContent(content: unknown): TranscriptBlock[] {
  if (typeof content === 'string') return content ? [{ type: 'text', text: content }] : []
  if (!Array.isArray(content)) return []
  const blocks: unknown[] = content
  const out: TranscriptBlock[] = []
  for (const block of blocks) {
    if (block === null || typeof block !== 'object' || !('type' in block)) continue
    if (block.type === 'text' && 'text' in block && typeof block.text === 'string' && block.text) {
      out.push({ type: 'text', text: block.text })
    } else if (block.type === 'image') {
      out.push({ type: 'text', text: IMAGE_NOTE })
    } else if (block.type === 'file') {
      const attachment = 'attachment' in block && block.attachment && typeof block.attachment === 'object'
        ? block.attachment as { name?: string; path?: string }
        : undefined
      out.push({ type: 'text', text: `${FILE_NOTE_PREFIX} ${attachment?.name ?? attachment?.path ?? 'file'}]` })
    }
  }
  return out
}

function assistantBlocks(content: unknown): TranscriptBlock[] {
  if (!Array.isArray(content)) return []
  const blocks: unknown[] = content
  const out: TranscriptBlock[] = []
  for (const block of blocks) {
    if (block === null || typeof block !== 'object' || !('type' in block)) continue
    if (block.type === 'text' && 'text' in block && typeof block.text === 'string' && block.text) {
      out.push({ type: 'text', text: block.text })
    } else if (block.type === 'reasoning' && 'text' in block && typeof block.text === 'string' && block.text) {
      out.push({ type: 'thinking', thinking: block.text })
    } else if (block.type === 'tool-call' && 'id' in block && 'name' in block) {
      out.push({
        type: 'toolCall',
        id: String(block.id),
        name: String(block.name),
        arguments: asObject('arguments' in block ? block.arguments : {}),
      })
    }
  }
  return out
}

function toolsFrom(schemas: readonly ToolSchema[] | undefined): TranscriptTool[] {
  return (schemas ?? [])
    .filter(tool => Boolean(tool.name))
    .map(tool => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    }))
}

/**
 * Build a Cursor transcript from a Harness generate request.
 * @param options - Harness request.
 * @returns the transcript.
 */
export function readRequest(options: GenerateOptions<string>): Transcript {
  let systemPrompt = typeof options.system === 'string' ? options.system : ''
  const messages: TranscriptMessage[] = []
  const toolNames = new Map<string, string>()

  for (const message of options.messages) {
    appendMessage(message, messages, toolNames, (prompt) => {
      systemPrompt = prompt
    })
  }

  return {
    systemPrompt,
    tools: toolsFrom(options.tools),
    messages,
  }
}

function appendMessage(
  message: RequestMessage,
  messages: TranscriptMessage[],
  toolNames: Map<string, string>,
  setSystem: (prompt: string) => void,
): void {
  switch (message.role) {
    case 'system':
      setSystem(textOf(message.content))
      break
    case 'developer': {
      const content = blocksFromContent(message.content)
      if (content.length) messages.push({ role: 'developer', content })
      break
    }
    case 'user':
      messages.push({ role: 'user', content: blocksFromContent(message.content) })
      break
    case 'assistant': {
      const content = assistantBlocks(message.content)
      for (const block of content) {
        if (block.type === 'toolCall') toolNames.set(block.id, block.name)
      }
      messages.push({ role: 'assistant', content })
      break
    }
    case 'tool': {
      const id = String(message.toolCallId)
      messages.push({
        role: 'toolResult',
        toolCallId: id,
        toolName: toolNames.get(id),
        isError: Boolean(message.isError),
        content: blocksFromContent(message.content),
      })
      break
    }
  }
}

/**
 * Stable fingerprint of one transcript message.
 * @param message - message to fingerprint.
 * @returns the fingerprint.
 */
export function fingerprint(message: TranscriptMessage): string {
  switch (message.role) {
    case 'user':
      return hash(`u\n${textOf(message.content)}`)
    case 'developer':
      return hash(`d\n${textOf(message.content)}`)
    case 'toolResult':
      return hash(`r\n${message.toolCallId ?? ''}\n${message.isError ? 1 : 0}\n${textOf(message.content)}`)
    case 'assistant': {
      const parts: string[] = []
      for (const block of message.content) {
        if (block.type === 'text' && block.text) parts.push(`t:${block.text}`)
        else if (block.type === 'toolCall') {
          parts.push(`c:${block.id}:${block.name}:${JSON.stringify(block.arguments)}`)
        }
      }
      return hash(`a\n${parts.join('\n')}`)
    }
  }
}

/**
 * Text of a newly added message, with developer context marked.
 * @param message - added message.
 * @returns the text to send.
 */
export function incrementText(message: TranscriptMessage): string {
  const text = textOf(message.content)
  return message.role === 'developer' && text ? `[context]\n${text}` : text
}

const TOOLS_NOTE =
  'Only the tools attached to this request are available. Cursor built-in file, shell, and edit tools are disabled; use the host tools instead.'

const INSTRUCTIONS_NOTE =
  'The system prompt and context messages below come from the host agent and already include instruction files such as AGENTS.md. Do not call a tool just to re-read those files unless the user asks.'

function renderMessage(message: TranscriptMessage): string {
  switch (message.role) {
    case 'user':
      return `### user\n${textOf(message.content)}`
    case 'developer':
      return `### context\n${textOf(message.content)}`
    case 'assistant': {
      const parts: string[] = []
      for (const block of message.content) {
        if (block.type === 'text' && block.text) parts.push(block.text)
        else if (block.type === 'toolCall') {
          parts.push(`calls ${block.name} (${block.id}) with ${JSON.stringify(block.arguments)}`)
        }
      }
      return `### assistant\n${parts.join('\n')}`
    }
    case 'toolResult':
      return `### ${message.toolName ?? 'tool'} (${message.toolCallId ?? ''})${message.isError ? ' [error]' : ''}\n${textOf(message.content) || '(no output)'}`
  }
}

/**
 * Render the transcript sent on the first Cursor turn.
 * @param systemPrompt - host system prompt.
 * @param messages - conversation messages.
 * @returns the rendered prompt.
 */
export function renderTranscript(systemPrompt: string, messages: TranscriptMessage[]): string {
  const parts = [TOOLS_NOTE]
  const system = systemPrompt.trim()
  if (system) parts.push(INSTRUCTIONS_NOTE, system)
  const history = messages.map(renderMessage).filter(Boolean)
  if (history.length) parts.push('Conversation so far:', ...history)
  return parts.join('\n\n')
}

/**
 * Convert a Harness tool result into the Cursor tool-result payload.
 * @param message - tool result message.
 * @param extraText - extra text appended to the result.
 * @returns the Cursor tool result.
 */
export function toolResultForCursor(message: TranscriptMessage, extraText?: string): {
  content: Array<{ type: 'text'; text: string }>
  isError: boolean
} {
  const content = message.content
    .filter((block): block is { type: 'text'; text: string } => block.type === 'text' && Boolean(block.text))
    .map(block => ({ type: 'text' as const, text: block.text }))
  if (extraText) content.push({ type: 'text', text: extraText })
  if (!content.length) content.push({ type: 'text', text: '(no output)' })
  return { content, isError: Boolean(message.isError) }
}

/**
 * Describe lines added to the system prompt since the previous turn.
 * @param before - previous system prompt.
 * @param after - current system prompt.
 * @returns the addition text, an empty string when unchanged, or undefined when lines were removed.
 */
export function systemPromptAddition(before: string, after: string): string | undefined {
  if (before === after) return ''
  const left = new Map<string, number>()
  for (const line of before.split('\n')) left.set(line, (left.get(line) ?? 0) + 1)
  const added: string[] = []
  for (const line of after.split('\n')) {
    const count = left.get(line) ?? 0
    if (count > 0) left.set(line, count - 1)
    else added.push(line)
  }
  for (const [line, count] of left) {
    if (count > 0 && line.trim()) return undefined
  }
  const text = added.join('\n').trim()
  return text ? `[system prompt update: these lines were added to the system prompt]\n${text}` : ''
}

/**
 * Fingerprint of the tool list attached to a request.
 * @param tools - tools to fingerprint.
 * @returns the fingerprint.
 */
export function toolsKeyOf(tools: TranscriptTool[]): string {
  return hash(JSON.stringify(tools.map(tool => [tool.name, tool.description, tool.parameters])))
}
