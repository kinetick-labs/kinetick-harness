/**
 * Configuration of the Lark / Feishu adapter.
 *
 * One product, two API hosts: `platform` selects the host and is also what the bot reports as its `platform`
 * (`id` is `lark:<appId>` while `platform` reports the configured `feishu` or `lark` and the adapter name is `lark`).
 *
 * `cardStreaming` decides whether the card mode edits its card message in place while states stream; `false` buffers
 * the states and sends one final `PATCH`, so a stream that needs a driver falls back to the `post` mode. Both modes are
 * always built, and core resolves one per message from what the message needs. Every mode is built from this
 * configuration, so a mode's operation table already reflects `callbacks` / `cardStreaming` and core never has to
 * consult those flags.
 *
 * The long-connection limits of the WS client live in `config.ws`, next to the core retry policy; the inbound ACK and
 * fragment rules that read them are in `ws.ts`.
 *
 * @module @deepseek-ai/cordis-plugin-im-adapter-lark/config
 */

import z from '@deepseek-ai/schemastery'
import {WsClientConfig} from '@deepseek-ai/cordis-plugin-im-core'

/** OpenAPI hosts of the two products, with the trailing slash route resolution relies on. */
export const DEFAULT_BASE_URLS = {
  feishu: 'https://open.feishu.cn/open-apis/',
  lark: 'https://open.larksuite.com/open-apis/',
} as const

/** `feishu` (open.feishu.cn) or `lark` (open.larksuite.com): the same platform behind two hosts. */
export type LarkPlatform = keyof typeof DEFAULT_BASE_URLS

/**
 * Long-connection settings (`ws`).
 *
 * The retry policy is the core one (`WsClientConfig`), restated here so one `ws` object configures the whole
 * connection. The frame limits bound what a single socket may buffer before the adapter refuses work: complete
 * frames, fragments of one message, partial messages being reassembled, and events admitted but not yet accepted by
 * the intake gate.
 */
export interface LarkWsConfig extends WsClientConfig {
  /** Largest accepted frame, in bytes. */
  maxFrameBytes: number
  /** Largest number of fragments one message may be split into. */
  maxFrameParts: number
  /** Partial messages the reassembly cache keeps before refusing new ones. */
  maxPendingFrames: number
  /** Events admitted but not yet accepted by intake; exceeding it closes the socket (backpressure). */
  maxPendingEvents: number
  /** Lifetime of a partial message, in milliseconds. */
  frameTimeoutMs: number
  /** Longest wait (ms) for a gateway `pong` after a `ping` before the socket is treated as dead and reconnected. */
  pongTimeoutMs: number
}

export const WsConfig: z<LarkWsConfig> = z.object({
  retryTimes: z.natural().description('first connectionHourofMax retries。').default(6),
  retryInterval: z.natural().role('ms').description('first connectionHourofRetryTimeinterval.').default(5 * 1000),
  retryLazy: z.natural().role('ms').description('connectCloseof afterRetryTimeinterval.').default(60 * 1000),
  maxFrameBytes: z.natural().min(1).default(1024 * 1024).description('maximum bytes per single long connection frame.'),
  maxFrameParts: z.natural().min(1).default(128).description('single (item)MessageMaximum splitMinuteframe count.'),
  maxPendingFrames: z.natural().min(1).default(64).description('sameHourReorganizedMessageupper limit.'),
  maxPendingEvents: z.natural().min(1).default(64).description('Acceptedbut the upper limit for events not yet in the database.'),
  frameTimeoutMs: z.natural().min(1).role('ms').default(30_000).description('unsettledMessageof the reorganizationTimeout。'),
  pongTimeoutMs: z.natural().min(1).role('ms').default(30_000).description('wait for gateway after heartbeat pong ofTimeoutTime。'),
}).description('Long connectionSettings')

/** Adapter configuration. */
export interface LarkConfig {
  /** `feishu` or `lark`: selects the OpenAPI host and the platform the bot reports. */
  platform: LarkPlatform
  /** Application (bot) id; also the `lark:<appId>` bot id. */
  appId: string
  /** Application secret, used only to obtain the tenant access token. */
  appSecret: string
  /** Override for the OpenAPI root; by default {@link DEFAULT_BASE_URLS}[`platform`]. */
  baseUrl?: string
  /** Edit the card message in place as states stream; `false` buffers them and sends one final `PATCH`. */
  cardStreaming: boolean
  /** Accept `card.action.trigger` over the long connection, i.e. interactive card buttons work. */
  callbacks: boolean
  /**
   * Longest wait (ms, from arrival) for a listener's `button.respond()` before a card callback is answered `{}`; the
   * platform discards an answer later than 3 s. Intake settling earlier answers at once.
   */
  callbackAnswerMs: number
  /** Declares `@all` mentions unless this is explicitly `false`, which renders an @all mention as text instead. */
  allowAtAll?: boolean
  /** Long-connection limits and retry policy. */
  ws: LarkWsConfig
}

export const Config: z<LarkConfig> = z.object({
  platform: z.union(['feishu', 'lark'] as const).default('feishu').description('Platform：feishu  or  lark。'),
  appId: z.string().required().description('BotsofApp ID (App ID)。'),
  appSecret: z.string().role('secret').required().description('BotsofApp secret (App Secret)。'),
  baseUrl: z.string().role('url').description('OpenAPI root address;DefaultByPlatformSelect.'),
  cardStreaming: z.boolean().default(true).description('In card mode, followStatusstreamingEditsameMonitem cardMessage；Closepost-bufferStatus, end only sendMontime PATCH。'),
  callbacks: z.boolean().default(true).description('Receive card.action.trigger card callback.'),
  callbackAnswerMs: z.natural().max(2_500).role('ms').default(1_500)
    .description('The maximum time for the card callback to wait for listener response (e.g., toast); ReplyEmpty response after timeout. Platform requires response within 3 seconds.'),
  allowAtAll: z.boolean().description('YesNoDeclaration @Everyone Mention;DefaultOn, explicitly set to false Hour @Everyone downgrade toText。'),
  ws: WsConfig,
}).description('Feishu / Lark adapterSettings')

/**
 * OpenAPI root actually used, ending in `/`.
 *
 * @param config - adapter configuration (or the platform/baseUrl pair).
 * @returns the base URL every route is resolved against.
 */
export function resolveBaseUrl(config: Pick<LarkConfig, 'platform' | 'baseUrl'>): string {
  return (config.baseUrl ?? DEFAULT_BASE_URLS[config.platform]).replace(/\/?$/, '/')
}
