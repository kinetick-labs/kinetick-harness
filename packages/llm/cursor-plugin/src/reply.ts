import { ToolCallId, type StreamChunk, type TokenUsage } from '@kinetick-labs/kh-llm'
import type { TranscriptBlock, TranscriptMessage } from './transcript.ts'

/** Terminal reason of one Cursor reply. */
export type StopReason = 'stop' | 'toolUse' | 'error' | 'aborted'

/** Tool call handed back to the Harness loop. */
export interface ReplyToolCall {
  id: string
  name: string
  arguments: Record<string, unknown>
}

/** Harness error codes emitted when a Cursor reply fails. */
export const ERROR_CODES = {
  error: 'CURSOR_RUN_FAILED',
  aborted: 'ABORTED',
  missingKey: 'MISSING_CREDENTIAL',
  empty: 'EMPTY_RESPONSE',
} as const

/** Async queue of Harness stream chunks produced by one Cursor reply. */
export class ChunkQueue implements AsyncIterable<StreamChunk> {
  private items: StreamChunk[] = []
  private done = false
  private waker: (() => void) | undefined

  /**
   * Append one stream chunk.
   * @param chunk - chunk to deliver to the consumer.
   */
  push(chunk: StreamChunk): void {
    if (this.done) return
    this.items.push(chunk)
    this.wake()
  }

  /** Mark the queue complete after the chunks already pushed. */
  end(): void {
    this.done = true
    this.wake()
  }

  private wake(): void {
    const waker = this.waker
    this.waker = undefined
    waker?.()
  }

  async *[Symbol.asyncIterator](): AsyncIterator<StreamChunk> {
    for (;;) {
      while (this.items.length) yield this.items.shift() as StreamChunk
      if (this.done) return
      await new Promise<void>((resolve) => {
        this.waker = resolve
      })
    }
  }
}

/** Accumulates one Cursor reply and writes the matching Harness stream chunks. */
export class Reply {
  /** Assistant message built from the reply so far. */
  readonly message: TranscriptMessage = { role: 'assistant', content: [] }
  /** Token usage reported by the Cursor run, when the run provides it. */
  usage: TokenUsage | undefined
  /** Terminal reason, set when the reply finishes. */
  stopReason: StopReason | undefined
  private open: { kind: 'text' | 'thinking'; index: number; block: TranscriptBlock } | undefined
  private nextIndex = 0
  private ended = false

  constructor(private readonly sink: ChunkQueue) {}

  /**
   * Content blocks of the assistant message.
   * @returns the current content blocks.
   */
  get content(): TranscriptBlock[] {
    return this.message.content
  }

  /**
   * Append thinking text.
   * @param chunk - thinking delta.
   */
  thinking(chunk: string): void {
    this.append('thinking', chunk)
  }

  /**
   * Append visible text.
   * @param chunk - text delta.
   */
  text(chunk: string): void {
    this.append('text', chunk)
  }

  /**
   * Record tool calls and emit the matching stream chunks.
   * @param calls - tool calls to hand back to the Harness loop.
   */
  toolCalls(calls: ReplyToolCall[]): void {
    this.close()
    const seen = new Set<string>()
    for (const call of calls) {
      if (seen.has(call.id)) continue
      seen.add(call.id)
      const args = call.arguments
      this.content.push({ type: 'toolCall', id: call.id, name: call.name, arguments: args })
      const index = this.nextIndex++
      const raw = JSON.stringify(args)
      const id = ToolCallId(call.id)
      this.sink.push({ type: 'block-start', index, blockType: 'tool-call' })
      this.sink.push({ type: 'tool-call-delta', index, id, name: call.name, argumentsDelta: raw })
      this.sink.push({
        type: 'block-end',
        index,
        block: { type: 'tool-call', id, name: call.name, arguments: raw },
      })
    }
  }

  /**
   * Finish the reply and close the stream.
   * @param reason - terminal reason.
   * @param errorMessage - failure text for an error or abort.
   * @param code - failure code. Defaults to the code for `reason`.
   */
  finish(reason: StopReason, errorMessage?: string, code?: string): void {
    if (this.ended) return
    this.ended = true
    this.close()
    this.stopReason = reason
    if (this.usage) this.sink.push({ type: 'usage', usage: this.usage })
    if (reason === 'error' || reason === 'aborted') {
      const message = errorMessage || (reason === 'aborted' ? 'Cursor run cancelled' : 'Cursor run failed')
      this.sink.push({
        type: 'finish',
        reason: { kind: reason, failure: { message, code: code ?? ERROR_CODES[reason] } },
      })
    } else if (reason === 'stop' && this.content.length === 0) {
      this.sink.push({
        type: 'finish',
        reason: {
          kind: 'error',
          failure: { message: 'Cursor returned an empty response', code: ERROR_CODES.empty },
        },
      })
    } else {
      this.sink.push({ type: 'finish', reason: { kind: reason === 'toolUse' ? 'tool-calls' : 'stop' } })
    }
    this.sink.end()
  }

  private append(kind: 'text' | 'thinking', chunk: string): void {
    if (!chunk) return
    if (this.open?.kind !== kind) {
      this.close()
      const block: TranscriptBlock = kind === 'text'
        ? { type: 'text', text: '' }
        : { type: 'thinking', thinking: '' }
      this.content.push(block)
      this.open = { kind, index: this.nextIndex++, block }
      this.sink.push({
        type: 'block-start',
        index: this.open.index,
        blockType: kind === 'text' ? 'text' : 'reasoning',
      })
    }
    if (this.open.block.type === 'text') this.open.block.text += chunk
    else if (this.open.block.type === 'thinking') this.open.block.thinking += chunk
    this.sink.push({
      type: kind === 'text' ? 'text-delta' : 'reasoning-delta',
      index: this.open.index,
      text: chunk,
    })
  }

  private close(): void {
    if (!this.open) return
    const { kind, index, block } = this.open
    this.open = undefined
    this.sink.push({
      type: 'block-end',
      index,
      block: kind === 'text' && block.type === 'text'
        ? { type: 'text', text: block.text }
        : { type: 'reasoning', text: block.type === 'thinking' ? block.thinking : '' },
    })
  }
}
