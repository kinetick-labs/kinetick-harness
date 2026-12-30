/** The bundle package names the kh installation selects, offers, installs on demand, or retires. */

/** Installation-owned defaults used when a shipped profile is first opened. */
export interface ProfileTemplate {
  /** Ordered bundle layer list. */
  bundles: readonly string[]
}

/** The shipped profile templates auto-initialized on first use, by name. */
export const PROFILE_TEMPLATES = {
  acp: {
    bundles: ['@kinetick-labs/kh-base', '@kinetick-labs/kh-acp-app'],
  },
  web: {
    bundles: ['@kinetick-labs/kh-base', '@kinetick-labs/kh-web-app'],
  },
  headless: {
    bundles: ['@kinetick-labs/kh-base', '@kinetick-labs/kh-headless'],
  },
  sdk: {
    bundles: ['@kinetick-labs/kh-base', '@kinetick-labs/kh-sdk-app'],
  },
  'sdk-preset': {
    bundles: ['@kinetick-labs/kh-base', '@kinetick-labs/kh-sdk-app', '@kinetick-labs/kh-sdk-preset'],
  },
  'sdk-minimal': {
    bundles: ['@kinetick-labs/kh-sdk-minimal'],
  },
  'cua-mcp': {
    bundles: ['@kinetick-labs/kh-cua-mcp'],
  },
} as const satisfies Record<string, ProfileTemplate>

/**
 * Installation-owned bundle tuples that an earlier release wrote into a shipped profile; app-boot replaces an exact
 * match with the {@link PROFILE_TEMPLATES} entry of the same name and leaves every other list untouched.
 */
export const INSTALLATION_OWNED_PROFILE_TUPLES: Readonly<Record<string, readonly string[]>> = {
  headless: ['@kinetick-labs/kh-base', '@kinetick-labs/kh-web-app', '@kinetick-labs/kh-headless'],
}

/** Bundles an earlier release shipped and the installation no longer carries; app-boot removes them from profiles. */
export const RETIRED_BUNDLES: ReadonlySet<string> = new Set([
  // The Web composition mounts Schedule itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.0-rc.2/schedule-bundle-retired/guide.md)).
  '@kinetick-labs/kh-experimental-schedule-bundle',
  '@kinetick-labs/kh-experimental-agent-team-profile',
  '@kinetick-labs/kh-experimental-ralph-bundle',
  // The Web composition mounts personalized recommendations itself
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.2-rc.5/personalized-recommendations-bundle-retired/guide.md)).
  '@kinetick-labs/kh-personalized-recommendations',
  // The Web composition mounts the Kinetick chat import row itself; the package stays installed as its plugin
  // ([upgrade guide](../../../../docs/upgrade-guide/v0.2.3-alpha.4/deepseek-chat-import-bundle-retired/guide.md)).
  '@kinetick-labs/kh-deepseek-chat-import',
])

/** The bundle list a `kh plugin` init uses for a name with no shipped template. */
export const DEFAULT_PROFILE_BUNDLES: readonly string[] = ['@kinetick-labs/kh-base']

/**
 * The bundles the kh installation ships for a person to switch on: each a
 * runtime dependency of the installation that declares `kh.bundle.patch`,
 * an `icon`, and `./locale/*.json` display metadata, selected by no shipped
 * template, and offered switched off by the plugin manager when listed
 * ([rationale](../../../../.agents/notes/archived/process/2026-09-15-shipped-optional-bundles.md),
 * [admission](../../../../.agents/notes/implemented/architecture/2026-09-21-experimental-capabilities-as-optional-bundles.md)).
 */
export const OPTIONAL_BUNDLES = [
  '@kinetick-labs/kh-timeline',
  '@kinetick-labs/kh-office-frame-forwarding-bundle',
  '@kinetick-labs/kh-experimental-session-search',
  '@kinetick-labs/kh-experimental-terminal-bundle',
  '@kinetick-labs/kh-experimental-badge-skill-bundle',
  '@kinetick-labs/kh-experimental-session-titles-bundle',
  '@kinetick-labs/kh-experimental-voice-input-bundle',
  '@kinetick-labs/kh-read-aloud-bundle',
  '@kinetick-labs/kh-experimental-cot-translation-bundle',
  '@kinetick-labs/kh-experimental-auto-review',
  '@kinetick-labs/kh-experimental-inspector-profile',
  '@kinetick-labs/kh-experimental-liveshare',
  '@kinetick-labs/kh-experimental-plugin-market-bundle',
  '@kinetick-labs/kh-experimental-tool-worktree',
  '@kinetick-labs/kh-experimental-forge-bundle',
  '@kinetick-labs/kh-session-auto-resume',
  '@kinetick-labs/kh-client-ui-connectors',
  '@kinetick-labs/kh-client-ui-exec-host',
] as const satisfies readonly string[]

/** Public KH release members available through the ordinary on-demand bundle installer. */
export const ON_DEMAND_BUNDLES = [
  '@kinetick-labs/kh-subagent-claude-code',
  '@kinetick-labs/kh-subagent-codex',
  '@kinetick-labs/kh-cursor-plugin',
] as const satisfies readonly string[]

/**
 * The official connector bundles: public KH release members published at the KH version and installed separately.
 * The installation does not ship them, and the plugin manager does not list one until a profile installs it.
 * `OFFICIAL_CONNECTOR_CATALOG` embeds their metadata in this order.
 */
export const CONNECTOR_BUNDLES = [
  '@kinetick-labs/kh-feishu',
  '@kinetick-labs/kh-wecom',
  '@kinetick-labs/kh-dingtalk',
  '@kinetick-labs/kh-tencent-meeting',
  '@kinetick-labs/kh-notion',
  '@kinetick-labs/kh-tencent-docs',
  '@kinetick-labs/kh-linear',
] as const satisfies readonly string[]
