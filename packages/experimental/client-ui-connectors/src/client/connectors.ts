/** The official connectors the Connectors tab offers, in display order. */

/** Dictionary prefix of one connector's title and description: its package name without the scope prefix. */
export type ConnectorId = 'feishu' | 'wecom' | 'dingtalk' | 'tencent-meeting' | 'notion' | 'tencent-docs' | 'linear'

/** One official connector bundle. */
export interface Connector {
  /** Dictionary prefix of its title and description. */
  readonly id: ConnectorId
  /** npm package name of its bundle, released with KH at the same version. */
  readonly packageName: string
}

/** Every official connector, in display order. */
export const CONNECTORS: readonly Connector[] = [
  { id: 'feishu', packageName: '@kinetick-labs/kh-feishu' },
  { id: 'wecom', packageName: '@kinetick-labs/kh-wecom' },
  { id: 'dingtalk', packageName: '@kinetick-labs/kh-dingtalk' },
  { id: 'tencent-meeting', packageName: '@kinetick-labs/kh-tencent-meeting' },
  { id: 'notion', packageName: '@kinetick-labs/kh-notion' },
  { id: 'tencent-docs', packageName: '@kinetick-labs/kh-tencent-docs' },
  { id: 'linear', packageName: '@kinetick-labs/kh-linear' },
]
