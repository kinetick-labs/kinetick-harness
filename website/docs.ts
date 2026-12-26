/**
 * Canonical publication manifest for the documentation website.
 *
 * Markdown stays in its owning repository tier. This manifest maps each
 * canonical source into matching route trees for both site locales; when a
 * translation is absent, both routes intentionally project the available
 * source instead of copying Markdown.
 */

/** Locale key used by the VitePress site. */
export type DocsLocale = 'root' | 'en'

/** Sidebar collection rendered for one locale and top-level module. */
export type DocsSidebar =
  | 'en-guide'
  | 'en-develop'
  | 'en-reference'

/** A page projected into the VitePress source tree. */
export interface DocsPage {
  /** VitePress locale whose route tree owns this projection. */
  locale: DocsLocale
  /** Language of the canonical source currently projected at this route. */
  contentLocale: 'zh-CN' | 'en-US'
  /** Repository-relative canonical Markdown source. */
  source: string
  /** VitePress route, including the `.md` suffix. */
  route: string
  /** Navigation label shown in the sidebar. */
  label: string
  /** Sidebar collection that owns the page, or null for a locale home page. */
  sidebar: DocsSidebar | null
  /** Section label within the sidebar. */
  section: string
  /** Stable order within the section. */
  order: number
  /** Heading levels included in this page's VitePress outline. */
  outline?: number | readonly [number, number] | 'deep' | false
  /** Additional repository paths that resolve to this page. */
  sourceAliases?: string[]
}

interface MirroredPage {
  source: string | Record<DocsLocale, string>
  route: string
  contentLocale: DocsPage['contentLocale'] | Record<DocsLocale, DocsPage['contentLocale']>
  label: Record<DocsLocale, string>
  sidebar: Record<DocsLocale, DocsSidebar | null>
  section: Record<DocsLocale, string>
  order: number
  outline?: DocsPage['outline']
  sourceAliases?: string[] | Partial<Record<DocsLocale, string[]>>
}

type PairedPage = Omit<MirroredPage, 'source' | 'contentLocale' | 'sourceAliases'> & {
  /** English Markdown source projected on the root and `/en/` routes. */
  source: string
  /** Language-neutral repository aliases, such as the directory of an index page. */
  sourceAliases?: string[]
}

function localized<T>(value: T | Record<DocsLocale, T>, locale: DocsLocale): T {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<DocsLocale, T>)[locale]
    : value
}

function mirroredPages(pages: MirroredPage[]): DocsPage[] {
  return pages.flatMap(page => (['root', 'en'] as const).map((locale) => {
    const aliases = page.sourceAliases === undefined
      ? undefined
      : Array.isArray(page.sourceAliases) ? page.sourceAliases : page.sourceAliases[locale]
    return {
      locale,
      contentLocale: localized(page.contentLocale, locale),
      source: localized(page.source, locale),
      route: locale === 'root' ? page.route : `en/${page.route}`,
      label: page.label[locale],
      sidebar: page.sidebar[locale],
      section: page.section[locale],
      order: page.order,
      ...(page.outline === undefined ? {} : { outline: page.outline }),
      ...(aliases === undefined ? {} : { sourceAliases: aliases }),
    }
  }))
}

function pairedPages(pages: PairedPage[]): DocsPage[] {
  return mirroredPages(pages.map((page) => {
    const sharedAliases = page.sourceAliases ?? []
    return {
      ...page,
      label: { root: page.label.en, en: page.label.en },
      section: { root: page.section.en, en: page.section.en },
      sidebar: { root: page.sidebar.en, en: page.sidebar.en },
      source: { root: page.source, en: page.source },
      contentLocale: { root: 'en-US', en: 'en-US' },
      sourceAliases: { root: sharedAliases, en: sharedAliases },
    }
  }))
}

const homeAndGuide = pairedPages([
  {
    source: 'docs/user/index.md',
    route: 'index.md',
    label: { root: 'KinetickHarness', en: 'KinetickHarness' },
    sidebar: { root: null, en: null },
    section: { root: 'Home', en: 'Home' },
    order: 0,
  },
  {
    source: 'docs/user/guide/index.md',
    route: 'guide/quickstart.md',
    label: { root: 'Use Web UI', en: 'Use the Web UI' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Guide', en: 'Guide' },
    order: 1,
    sourceAliases: ['docs/user/guide'],
  },
  {
    source: 'docs/user/guide/providers.md',
    route: 'guide/providers.md',
    label: { root: 'ConfigurationModel', en: 'Configure models' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Guide', en: 'Guide' },
    order: 2,
  },
  {
    source: 'docs/user/guide/network-proxy.md',
    route: 'guide/network-proxy.md',
    label: { root: 'Networkproxy', en: 'Network proxy' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Guide', en: 'Guide' },
    order: 3,
  },
  {
    source: 'docs/user/guide/public-deployments.md',
    route: 'guide/public-deployments.md',
    label: { root: 'Public deployment', en: 'Public deployments' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Guide', en: 'Guide' },
    order: 4,
  },
  {
    source: 'docs/user/guide/privacy.md',
    route: 'guide/privacy.md',
    label: { root: 'DataandNetwork', en: 'Data and network' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Guide', en: 'Guide' },
    order: 5,
  },
  {
    source: 'docs/user/guide/python-sdk.md',
    route: 'guide/python-sdk.md',
    label: { root: 'Python', en: 'Python' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'SDK', en: 'SDK' },
    order: 1,
  },
  {
    source: 'docs/user/guide/github-review.md',
    route: 'guide/github-review.md',
    label: { root: 'GitHub ReviewSessions', en: 'GitHub review sessions' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Automation', en: 'Automation' },
    order: 1,
  },
  {
    source: 'docs/user/guide/schedule.md',
    route: 'guide/schedule.md',
    label: { root: 'SessionsInternal reminder', en: 'Session reminders' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Automation', en: 'Automation' },
    order: 2,
  },
  {
    source: 'docs/user/guide/mcp-memory.md',
    route: 'guide/mcp-memory.md',
    label: { root: 'Memory MCP', en: 'Memory MCP' },
    sidebar: { root: 'en-guide', en: 'en-guide' },
    section: { root: 'Integrations', en: 'Integrations' },
    order: 1,
  },
])

const develop = pairedPages([
  {
    source: 'docs/user/develop/basic/index.md',
    route: 'develop/basic/index.md',
    label: { root: 'theMonone Harness Plugin', en: 'Your first Harness plugin' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Basics', en: 'Basics' },
    order: 1,
    sourceAliases: ['docs/user/develop/basic'],
  },
  {
    source: 'docs/user/develop/basic/tool.md',
    route: 'develop/basic/tool.md',
    label: { root: 'developmentMonone Tool', en: 'Build a tool' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Basics', en: 'Basics' },
    order: 2,
  },
  {
    source: 'docs/user/develop/basic/config.md',
    route: 'develop/basic/config.md',
    label: { root: 'PluginConfiguration', en: 'Plugin configuration' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Basics', en: 'Basics' },
    order: 3,
  },
  {
    source: 'docs/user/develop/basic/publish.md',
    route: 'develop/basic/publish.md',
    label: { root: 'packaging andInstall plugin', en: 'Package and install' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Basics', en: 'Basics' },
    order: 4,
  },
  {
    source: 'docs/user/develop/framework/index.md',
    route: 'develop/framework/index.md',
    label: { root: 'Pluginand lifecycle', en: 'Plugin lifecycle' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Framework', en: 'Framework' },
    order: 1,
    sourceAliases: ['docs/user/develop/framework'],
  },
  {
    source: 'docs/user/develop/framework/service.md',
    route: 'develop/framework/service.md',
    label: { root: 'Serviceand dependencies', en: 'Services and dependencies' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Framework', en: 'Framework' },
    order: 2,
  },
  {
    source: 'docs/user/develop/framework/events.md',
    route: 'develop/framework/events.md',
    label: { root: 'eventSYSTEM', en: 'Event system' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Framework', en: 'Framework' },
    order: 3,
  },
  {
    source: 'docs/user/develop/practice/index.md',
    route: 'develop/practice/index.md',
    label: { root: 'of abilityWedLayer splitMinute', en: 'Capability layering' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Practice', en: 'Practice' },
    order: 1,
    sourceAliases: ['docs/user/develop/practice'],
  },
  {
    source: 'docs/user/develop/practice/llm-adapter.md',
    route: 'develop/practice/llm-adapter.md',
    label: { root: 'LLM adapter', en: 'LLM adapter' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Practice', en: 'Practice' },
    order: 2,
  },
  {
    source: 'docs/user/develop/practice/dynamic-cordis.md',
    route: 'develop/practice/dynamic-cordis.md',
    label: { root: 'Persist Harness Plugin', en: 'Persistent Harness plugins' },
    sidebar: { root: 'en-develop', en: 'en-develop' },
    section: { root: 'Practice', en: 'Practice' },
    order: 3,
  },
])

const cordisTutorial = pairedPages(([
  ['index.md', 'overview', 'Overview'],
  ['01-first-plugin.md', '1. theMononePlugin', '1. Your first plugin'],
  ['02-lifecycle-and-effects.md', '2. Lifecycle and side effects', '2. Lifecycle and effects'],
  ['03-services.md', '3. Service', '3. Services'],
  ['04-events.md', '4. event', '4. Events'],
  ['05-config.md', '5. Configuration', '5. Configuration'],
  ['06-composition-and-hmr.md', '6. Composition and hot reload', '6. Composition and HMR'],
  ['07-into-the-harness.md', '7. enter Harness', '7. Into the harness'],
] as const).map(([file, rootLabel, enLabel], order): PairedPage => ({
  source: `docs/cordis-tutorial/${file}`,
  route: `develop/cordis-tutorial/${file}`,
  label: { root: rootLabel, en: enLabel },
  sidebar: { root: 'en-develop', en: 'en-develop' },
  section: { root: 'Cordis framework tutorial', en: 'Cordis framework tutorial' },
  order,
  ...(file === 'index.md' ? { sourceAliases: ['docs/cordis-tutorial'] } : {}),
})))

const cordisPrimerReference = pairedPages([
  {
    source: 'docs/cordis-primer.md',
    route: 'reference/cordis-primer.md',
    label: { root: 'Cordis Introductory', en: 'Cordis primer' },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Concepts', en: 'Concepts' },
    order: 1,
  },
])

/**
 * Subsystem pages grouped by the concern they document, as `[Chinese section,
 * English section, pages]`. One flat list of every subsystem pushed the rest of
 * the reference sidebar below the fold.
 */
const subsystemGroups = [
  ['overview', 'Overview', [
    ['README.md', 'ChildSYSTEM', 'Subsystems'],
  ]],
  ['Core andScope', 'Core and scopes', [
    ['core.md', 'core', 'Core'],
    ['scope.md', 'Scope', 'Scopes'],
  ]],
  ['Sessionsand persistence', 'Sessions and persistence', [
    ['session.md', 'Sessions', 'Sessions'],
    ['session-query.md', 'SessionsQuery', 'Session query'],
    ['session-reference.md', 'Sessionsquote', 'Session references'],
    ['session-title.md', 'SessionsTitle', 'Session titles'],
    ['session-projection.md', 'SessionsProject', 'Session projections'],
    ['persistence.md', 'SessionsPersist', 'Session persistence'],
    ['spill.md', 'Spill Storage', 'Spill storage'],
  ]],
  ['ModelandContext', 'Model and context', [
    ['llm-streaming.md', 'LLM streaming response', 'LLM streaming'],
    ['token-meter.md', 'Token Measure', 'Token metering'],
    ['system-prompt.md', 'System prompt', 'System prompts'],
    ['compaction.md', 'ContextCompaction', 'Compaction'],
  ]],
  ['ExecutelinesandTool', 'Execution and tools', [
    ['tools.md', 'Tool', 'Tools'],
    ['shell.md', 'Bash Executelines', 'Bash execution'],
    ['subprocess.md', 'Subprocess', 'Subprocesses'],
    ['terminal.md', 'PTY Sessions', 'PTY sessions'],
    ['jobs.md', 'Background job', 'Background jobs'],
    ['filesystem.md', 'fileSYSTEM', 'Filesystem'],
    ['lsp.md', 'LSP Navigation', 'LSP navigation'],
    ['ptc-runtime.md', 'PTC RunHour', 'PTC runtime'],
    ['web.md', 'Web Access', 'Web access'],
    ['skills.md', 'Skills', 'Skills'],
    ['workflow.md', 'Workflow', 'Workflows'],
    ['subagent.md', 'Subagents', 'Subagents'],
  ]],
  ['strategy and interaction', 'Policy and interaction', [
    ['approval.md', 'Approval', 'Approvals'],
    ['permission-presets.md', 'Permissionpreset', 'Permission presets'],
    ['sandbox.md', 'Sandbox', 'Sandboxing'],
    ['plan.md', 'Planmode', 'Plan mode'],
    ['user-questions.md', 'Userinteraction', 'User interaction'],
    ['commands.md', 'command', 'Human commands'],
    ['goal.md', 'Goal', 'Goals'],
    ['schedule.md', 'FixedHourRemind', 'Scheduled reminders'],
  ]],
  ['Platformand access', 'Platform and access', [
    ['web-server.md', 'HTTP Servicedevice', 'HTTP server'],
    ['web-client.md', 'Web Client Architecture', 'Web Client architecture'],
    ['client-modules.md', 'clientModule', 'Client modules'],
    ['slots.md', 'client Slots', 'Client slots'],
    ['client-resources.md', 'client resources', 'Client resources'],
    ['sidebar-right.md', 'right side Sidebar', 'Right Sidebar'],
    ['conversation.md', 'Conversation Assembly', 'Conversation assembly'],
    ['typert.md', 'Typert', 'Typert'],
    ['storage.md', 'Storage', 'Storage'],
    ['workspace.md', 'Workspaces', 'Workspaces'],
    ['settings.md', 'UserSettings', 'User settings'],
    ['credentials.md', 'UserCredentials', 'User credentials'],
  ]],
] as const

const subsystemsReference = subsystemGroups.flatMap(([rootSection, enSection, files]) => pairedPages(
  files.map(([file, rootLabel, enLabel], order): PairedPage => ({
    source: `docs/subsystems/${file}`,
    route: file === 'README.md' ? 'reference/subsystems/index.md' : `reference/subsystems/${file}`,
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: rootSection, en: enSection },
    order,
    // Subsystem pages carry long third-level sections a two-level outline reaches.
    outline: [2, 3],
    ...(file === 'README.md' ? { sourceAliases: ['docs/subsystems'] } : {}),
  })),
))

const reference = [
  // `docs/deepseek-llm-api-wire-extensions.md` is a repository-only provider protocol reference.
  // Projected links intentionally resolve to its GitHub source instead of a public site route.
  ...pairedPages(([
    ['docs/architecture.md', 'reference/index.md', 'Architecture', 'Architecture', 0],
  ] as const).map(([source, route, rootLabel, enLabel, order]): PairedPage => ({
    source,
    route,
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Concepts', en: 'Concepts' },
    order,
  }))),
  ...pairedPages(([
    ['docs/capability-seams.md', 'reference/capability-seams.md', 'abilityService', 'Capability services', 2],
    ['docs/agent-lifecycle.md', 'reference/agent-lifecycle.md', 'Agent Lifecycle', 'Agent lifecycle', 3],
    ['docs/tool-execution-pipeline.md', 'reference/tool-execution-pipeline.md', 'Tool Executelines', 'Tool execution', 4],
    ['docs/api-gateway.md', 'reference/api-gateway.md', 'API Gateway', 'API Gateway', 5],
  ] as const).map(([source, route, rootLabel, enLabel, order]): PairedPage => ({
    source,
    route,
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Concepts', en: 'Concepts' },
    order,
  }))),
  ...pairedPages(([
    ['docs/config-catalog.md', 'reference/config-catalog.md', 'PluginConfiguration', 'Plugin configuration'],
    ['docs/tool-catalog.md', 'reference/tool-catalog.md', 'Tool Schema', 'Tool schemas'],
    ['docs/persistence-catalog.md', 'reference/persistence-catalog.md', 'Persistence event', 'Persistence events', 'deep'],
  ] as const).map(([source, route, rootLabel, enLabel, outline], order): PairedPage => ({
    source,
    route,
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Generated reference', en: 'Generated reference' },
    order,
    ...(outline === undefined ? {} : { outline }),
  }))),
  ...pairedPages(([
    ['context.md', 'Context', 'Context'],
    ['events.md', 'Events', 'Events'],
    ['fiber.md', 'Fiber', 'Fiber'],
    ['registry.md', 'Plugin Registry', 'Plugin Registry'],
    ['service.md', 'Service', 'Service'],
  ] as const).map(([file, rootLabel, enLabel], order): PairedPage => ({
    source: `docs/cordis-api/${file}`,
    route: `reference/cordis-api/${file}`,
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Cordis Core API', en: 'Cordis Core API' },
    order,
  }))),
  ...mirroredPages(([
    ['inherited.md', 'InheritedInterfaceFace', 'Inherited surface'],
  ] as const).map(([file, rootLabel, enLabel], order): MirroredPage => ({
    source: `docs/cordis-api/${file}`,
    route: `reference/cordis-api/${file}`,
    contentLocale: 'en-US',
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Cordis Core API', en: 'Cordis Core API' },
    order: order + 5,
  }))),
  ...pairedPages(([
    ['adding-a-package.md', 'Added Package', 'Adding a package'],
    ['adding-a-tool.md', 'Added Tool', 'Adding a tool'],
    ['adding-an-llm-adapter.md', 'Added LLM Adapter', 'Adding an LLM adapter'],
    ['adding-a-settings-card.md', 'AddedSettingsPage', 'Adding a settings page'],
    ['extension-cookbook.md', 'Extension mode', 'Extension patterns'],
  ] as const).map(([file, rootLabel, enLabel], order): PairedPage => ({
    source: `docs/cookbook/${file}`,
    route: `reference/cookbook/${file}`,
    label: { root: rootLabel, en: enLabel },
    sidebar: { root: 'en-reference', en: 'en-reference' },
    section: { root: 'Cookbook', en: 'Cookbook' },
    order,
  }))),
]

/**
 * Sidebar collections of each locale, in the order the site's navigation
 * presents them. The navigation bar and the llms.txt index both read this
 * sequence, so a new collection lands in both surfaces together.
 */
export const localeCollections = {
  root: ['en-guide', 'en-develop', 'en-reference'],
  en: ['en-guide', 'en-develop', 'en-reference'],
} as const satisfies Record<DocsLocale, readonly DocsSidebar[]>

/** A sidebar group, matched to pages by `label`. */
export interface DocsSection {
  /** Group heading, equal to the `section` field of every page it holds. */
  label: string
  /** Render the group collapsed until it holds the page being read. */
  collapsed?: boolean
}

/**
 * Every sidebar group, in the order its locale renders it.
 *
 * The subsystem groups collapse because together they outnumber the rest of the
 * reference sidebar; expanded, they push every other group below the fold.
 */
const englishSections: readonly DocsSection[] = [
  { label: 'Guide' }, { label: 'SDK' }, { label: 'Automation' }, { label: 'Integrations' },
  { label: 'Basics' }, { label: 'Framework' }, { label: 'Practice' }, { label: 'Cordis framework tutorial' },
  { label: 'Concepts' }, { label: 'Generated reference' }, { label: 'Cordis Core API' }, { label: 'Cookbook' },
  { label: 'Overview' },
  { label: 'Core and scopes', collapsed: true },
  { label: 'Sessions and persistence', collapsed: true },
  { label: 'Model and context', collapsed: true },
  { label: 'Execution and tools', collapsed: true },
  { label: 'Policy and interaction', collapsed: true },
  { label: 'Platform and access', collapsed: true },
]

/** Sidebar groups for both route trees. The site publishes English at each tree. */
const sections: Record<DocsLocale, readonly DocsSection[]> = {
  root: englishSections,
  en: englishSections,
}

/**
 * Placement and collapse behavior of one sidebar group.
 *
 * @param locale - Route tree whose sidebar is being built.
 * @param label - Section label carried by the pages in the group.
 * @returns The declared group, plus its zero-based position in the locale.
 * @throws When the locale declares no placement for the label. Ranking by list
 *   membership alone would sort an undeclared group silently ahead of every
 *   declared one.
 */
export function sectionSpec(locale: DocsLocale, label: string): DocsSection & { index: number } {
  const declared = sections[locale]
  const section = declared.find(candidate => candidate.label === label)
  if (section === undefined) throw new Error(`Sidebar section "${label}" has no placement in the ${locale} locale.`)
  return { ...section, index: declared.indexOf(section) }
}

/** Every canonical page published by the documentation website. */
export const docsPages: DocsPage[] = [
  ...homeAndGuide,
  ...develop,
  ...cordisTutorial,
  ...cordisPrimerReference,
  ...subsystemsReference,
  ...reference,
]

/**
 * Pages of one sidebar collection, in the order the sidebar lists them.
 *
 * @param locale - Route tree whose sidebar is being built.
 * @param collection - Sidebar collection to read.
 * @returns The collection's pages, ordered by section placement then by `order`.
 */
export function orderedPages(locale: DocsLocale, collection: DocsSidebar): DocsPage[] {
  return docsPages
    .filter(page => page.locale === locale && page.sidebar === collection)
    .sort((left, right) => (
      sectionSpec(locale, left.section).index - sectionSpec(locale, right.section).index
      || left.order - right.order
    ))
}

/**
 * Site-relative link for a published route.
 *
 * @param route - Manifest route, including its `.md` suffix.
 * @returns The link VitePress serves the route at.
 */
export function routeLink(route: string): string {
  return `/${route.replace(/(?:index)?\.md$/, '')}`
}

/**
 * Where a top-level navigation item lands.
 *
 * The target is derived rather than written down: a collection whose first page
 * is renamed or reordered would otherwise leave the navigation bar pointing at
 * a route the manifest no longer publishes.
 *
 * @param locale - Route tree the navigation item belongs to.
 * @param collection - Sidebar collection the item opens.
 * @returns Site-relative link of the collection's first page.
 * @throws When the collection publishes no page.
 */
export function landingLink(locale: DocsLocale, collection: DocsSidebar): string {
  const first = orderedPages(locale, collection)[0]
  if (first === undefined) throw new Error(`Sidebar collection "${collection}" publishes no page.`)
  return routeLink(first.route)
}
