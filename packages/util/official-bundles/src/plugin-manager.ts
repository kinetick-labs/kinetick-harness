/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@kinetick-labs/kh-plugin-manager', '@deepseek-ai/cordis-plugin-loader',
  '@deepseek-ai/cordis-plugin-include', '@kinetick-labs/kh-api-gateway',
  '@kinetick-labs/kh-host-webserver', '@kinetick-labs/kh-client-modules',
  '@kinetick-labs/kh-client-ui-plugin-manager',
  '@kinetick-labs/kh-host-plugin-inventory', '@kinetick-labs/kh-typert-registry',
  '@kinetick-labs/kh-api-remotes', '@kinetick-labs/kh-api-remote-access',
  '@deepseek-ai/cordis-plugin-timer', '@kinetick-labs/kh-client-connection',
  '@kinetick-labs/kh-host-frontend-static', '@kinetick-labs/kh-tools',
  '@kinetick-labs/kh-hmr',
])

/**
 * Built-in profile bundles, the standalone worktree tool, the Computer Use MCP profile
 * bundle, and the execution environment option, which have no plugin manager page, also
 * while enabled. Their Host availability and activation stay intact, so a deployment's
 * configuration still enables them.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@kinetick-labs/kh-base',
  '@kinetick-labs/kh-web-app',
  '@kinetick-labs/kh-desktop-host',
  '@kinetick-labs/kh-headless',
  '@kinetick-labs/kh-sdk-app',
  '@kinetick-labs/kh-acp-app',
  '@kinetick-labs/kh-sdk-minimal',
  '@kinetick-labs/kh-experimental-tool-worktree',
  '@kinetick-labs/kh-cua-mcp',
  '@kinetick-labs/kh-client-ui-environment',
])

/** Bundles whose plugin manager cards and details require the Desktop renderer. */
export const DESKTOP_ONLY_BUNDLES: ReadonlySet<string> = new Set([
  '@kinetick-labs/kh-office-frame-forwarding-bundle',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@kinetick-labs/kh-experimental-voice-input-bundle',
  '@kinetick-labs/kh-read-aloud-bundle',
  '@kinetick-labs/kh-experimental-plugin-market-bundle',
  '@kinetick-labs/kh-experimental-auto-review',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@kinetick-labs/kh-experimental-inspector-profile',
  '@kinetick-labs/kh-cua-bundle',
  '@kinetick-labs/kh-timeline',
  '@kinetick-labs/kh-experimental-terminal-bundle',
  '@kinetick-labs/kh-experimental-cot-translation-bundle',
  '@kinetick-labs/kh-experimental-session-search',
  '@kinetick-labs/kh-experimental-session-titles-bundle',
  '@kinetick-labs/kh-experimental-badge-skill-bundle',
  '@kinetick-labs/kh-experimental-ralph-bundle',
  '@kinetick-labs/kh-deepseek-chat-import',
  '@kinetick-labs/kh-office-frame-forwarding-bundle',
  '@kinetick-labs/kh-session-auto-resume',
  '@kinetick-labs/kh-subagent-codex',
  '@kinetick-labs/kh-subagent-claude-code',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@kinetick-labs/kh-cua-bundle',
  '@kinetick-labs/kh-cua-mcp',
  '@kinetick-labs/kh-timeline',
  '@kinetick-labs/kh-experimental-terminal-bundle',
  '@kinetick-labs/kh-experimental-voice-input-bundle',
  '@kinetick-labs/kh-read-aloud-bundle',
  '@kinetick-labs/kh-experimental-auto-review',
  '@kinetick-labs/kh-experimental-inspector-profile',
  '@kinetick-labs/kh-experimental-forge-bundle',
  '@kinetick-labs/kh-experimental-tool-worktree',
  '@kinetick-labs/kh-experimental-cot-translation-bundle',
  '@kinetick-labs/kh-experimental-session-search',
  '@kinetick-labs/kh-experimental-session-titles-bundle',
  '@kinetick-labs/kh-experimental-badge-skill-bundle',
  '@kinetick-labs/kh-experimental-ralph-bundle',
  '@kinetick-labs/kh-experimental-plugin-market-bundle',
  '@kinetick-labs/kh-experimental-liveshare',
  '@kinetick-labs/kh-deepseek-chat-import',
  '@kinetick-labs/kh-session-auto-resume',
  '@kinetick-labs/kh-client-ui-connectors',
  '@kinetick-labs/kh-client-ui-environment',
  '@kinetick-labs/kh-office-frame-forwarding-bundle',
])
