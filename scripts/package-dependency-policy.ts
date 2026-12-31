/** Explicit exceptions and Host packages for the published dependency policy. */

/** Packages treated as Client/Host packages without declaring `kh.client`. */
const CLIENT_FACE_INCLUDE: readonly string[] = []

/** Packages exempted from automatic Client/Host treatment despite declaring `kh.client`. */
const CLIENT_FACE_EXCLUDE: readonly string[] = [
  '@kinetick-labs/kh-api-session-controller',
  '@kinetick-labs/kh-api-workspace-controller',
]

/** Host-only packages whose peer relays are deliberately flattened. */
const HOST_DEPENDENCY_PACKAGES: readonly string[] = [
  '@kinetick-labs/kh-llm',
  '@kinetick-labs/kh-session',
  '@kinetick-labs/kh-session-store',
]

/** Required peers whose Host imports are type-only: Cordis services, and packages whose types a published declaration exposes. */
const REQUIRED_SERVICE_PEERS = {
  '@kinetick-labs/kh-api-terminal-controller': ['@kinetick-labs/kh-subprocess'],
  // Not a service: the published Session event types are built from kh-llm message types, which must resolve
  // wherever kh-session is installed.
  '@kinetick-labs/kh-session': ['@kinetick-labs/kh-llm'],
  // The published Session construction signatures name Session data types, which must resolve wherever
  // session-store is installed.
  '@kinetick-labs/kh-session-store': ['@kinetick-labs/kh-session-data'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Development-only package relationships not represented by source imports. */
const CONFIGURATION_ONLY_DEV_DEPENDENCIES = {
  '@kinetick-labs/kh-client-locale': ['@kinetick-labs/kh-api-remotes'],
  '@kinetick-labs/kh-client-ui-conversation': [
    '@kinetick-labs/kh-api-remotes',
    '@kinetick-labs/kh-client-ui-workspace',
  ],
  '@kinetick-labs/kh-client-ui-model-selection': ['@kinetick-labs/kh-client-ui-input-trigger'],
  '@kinetick-labs/kh-client-ui-sidebar': ['@kinetick-labs/kh-client-ui-workspace'],
  '@kinetick-labs/kh-client-ui-subagent': ['@kinetick-labs/kh-client-ui-input-trigger'],
  '@kinetick-labs/kh-client-ui-theme': ['@kinetick-labs/kh-api-remotes'],
  '@kinetick-labs/kh-client-ui-tool': ['@kinetick-labs/kh-api-remotes'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/**
 * Host imports each package's build inlines into its published library. Neither npm consumers nor the
 * Python runtime deploy resolve them from node_modules, so they stay in devDependencies; an entry
 * presumes the package's tsdown configuration keeps inlining it.
 */
const BUNDLED_HOST_IMPORTS = {
  '@kinetick-labs/kh-experimental-liveshare': [
    'mdast-util-from-markdown',
    'mdast-util-gfm',
    'mdast-util-math',
    'micromark-extension-gfm',
    'micromark-extension-math',
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Workspace packages whose complete runtime surface is safe across duplicate installations. */
const DUPLICATE_SAFE_PACKAGES: readonly string[] = [
  '@kinetick-labs/kh-brand',
  '@kinetick-labs/kh-lazy-require',
  '@kinetick-labs/kh-typert-protocol',
  '@kinetick-labs/kh-util-code-language',
  '@kinetick-labs/kh-util-crypto',
  '@kinetick-labs/kh-util-text-detection',
  '@kinetick-labs/kh-util-text-search',
  '@kinetick-labs/kh-util-text-secrets',
  '@kinetick-labs/kh-util-values',
]

/**
 * Runtime exports whose values remain valid when npm installs another package copy.
 * New entries are forbidden by default. Automated agents must not add an
 * exception; every addition requires explicit human review and a dedicated,
 * prominent heading in the pull request description.
 */
const SAFE_HOST_DEPENDENCY_EXPORTS = {
  '@kinetick-labs/kh-atomic-write': ['withFileLock', 'writeFileAtomic'],
  '@kinetick-labs/kh-deque': ['Deque'],
  // Pure rendering of the caller's own value; no shared class identity or module state.
  '@kinetick-labs/kh-error': ['errorMessage'],
  // Each consumer defines its own file operations over its own registry instance; nothing shares identity.
  '@kinetick-labs/kh-fs-exec-host': ['ExecHostFiles'],
  // Builds a dispatcher from the resolved proxy policy; the caller owns and closes it.
  '@kinetick-labs/kh-http-proxy': ['createRouteDispatcher'],
  // Only read the caller's Context or make structural calls on the caller's launch snapshot; the fallback creates a
  // plain object on the spot, and neither function checks class identity or keeps module state.
  '@kinetick-labs/kh-launch-environment': ['launchEnvironmentOf', 'launchedThroughSsh'],
  // The Liveshare wire codec and identity helpers are stateless functions over caller-owned values.
  '@kinetick-labs/kh-experimental-liveshare-protocol': [
    'LIVESHARE_CAPABILITIES', 'LIVESHARE_PROTOCOL_VERSION', 'parseRelayFrame', 'parseShareAccessState',
    'parseTunnelWorkerCommand', 'parseTunnelWorkerEvent', 'rawText', 'sendFrame', 'unsupportedFrameRefusal',
    'viewerRequestFields', 'identityFromKey', 'identityKeyOf',
  ],
  // The shipped profile templates are plain data; a consumer reads their bundle names only.
  '@kinetick-labs/kh-official-bundles': ['PROFILE_TEMPLATES'],
  // Messages and assembled blocks are plain data. Each caller owns its assembler.
  '@kinetick-labs/kh-llm': ['BlockAssembler', 'callConfigEquals', 'createUserMessage'],
  '@kinetick-labs/kh-session-format': ['sessionFormatLogFilename'],
  // A string constant: the error code a kernel read reports for an unregistered state key.
  '@kinetick-labs/kh-session-data': ['SESSION_STATE_UNREGISTERED'],
  '@kinetick-labs/kh-storage-domain': ['defineDomain'],
  // Pure path helper over the caller-supplied environment; no shared state or identity checks.
  '@kinetick-labs/kh-home-paths': ['resolveKhHome'],
  '@kinetick-labs/kh-timeout': ['MAX_TIMER_DELAY_MS'],
  // Both operate only on the caller's subprocess service and handle; the module memoizes only the binary path.
  '@kinetick-labs/kh-util-ripgrep': ['readRipgrepLines', 'spawnRipgrep'],
  '@deepseek-ai/schemastery': ['default'],
} as const satisfies HostDependencyExports

/** Runtime exports that require every consumer to resolve the provider's shared peer instance. */
const PEER_REQUIRED_HOST_EXPORTS = {
  // A native group registers its children in the running Loader’s entry tree.
  '@deepseek-ai/cordis-plugin-loader': ['Group'],
  // Agent notifications must use the installed Agent and scope dispatch implementation.
  '@kinetick-labs/kh-agent': ['emitAgentEvent'],
  // Task declarations and selection use the profile's installed auxiliary service.
  '@kinetick-labs/kh-auxiliary-model': ['AuxiliaryModel'],
  // File queries and launches use the Host's installed desktop integration.
  '@kinetick-labs/kh-native-command': [
    'canOpenNativePath', 'nativeFileManager', 'nativeFileApplications', 'openNativeFileApplication',
    'openNativeAssociatedPath', 'revealNativePath',
  ],
  // CUA mounts the installed provider and shares registry error classes with PTC.
  '@kinetick-labs/kh-ptc-runtime-node': ['default'],
  '@kinetick-labs/kh-tool-registry-ptc': ['PtcToolRegistry'],
  // CUA checks UserQuestionError and preserves AttachmentError from image admission; longEdgeDimensions is pure
  // arithmetic that rides the same peer.
  '@kinetick-labs/kh-attachment': ['admitEncodedImages', 'longEdgeDimensions'],
  '@kinetick-labs/kh-user-questions': ['UserQuestionError'],
  // The tool registry and every subclass rely on `instanceof` against one HarnessError class.
  '@kinetick-labs/kh-error': ['HarnessError'],
  // Provider adapters extend the shared LlmAdapter base and throw the shared LlmError; ToolCallId and ReasoningEffortId brand ids.
  '@kinetick-labs/kh-llm': ['LlmAdapter', 'LlmError', 'ReasoningEffortId', 'ToolCallId'],
  // The Remote plugin uses the injected credential service; its key helper follows that peer.
  '@kinetick-labs/kh-credentials': ['credentialKey'],
  // The two login issuers share the directory's display fields and requested browser hints.
  '@kinetick-labs/kh-device-hub/identity': ['newDeviceId', 'readBrowserDeviceDetails', 'BROWSER_DEVICE_HINTS'],
  // The controller shares the installed translator's error identity and provider migration rules.
  '@kinetick-labs/kh-experimental-translator': ['default', 'TranslationError'],
  // Stateless; a safe classification would turn the forge panel's forge peer into a dependency.
  '@kinetick-labs/kh-experimental-forge': ['changeRequestKey'],
  // `instanceof` checks need the worktree service's own class instance.
  '@kinetick-labs/kh-experimental-worktree': ['WorktreeError'],
  // Stateless; the injected WebServer remains a peer. The adaptive directory picker's boot resolution hands only a
  // scalar address text to isLoopbackHost, a pure predicate; it shares no WebServer instance through it.
  '@kinetick-labs/kh-host-webserver': ['isLoopbackHost', 'normalizeBindAddress'],
  // A server saved from the Connectors form must match the installed MCP manager's server row schema.
  '@kinetick-labs/kh-mcp-manager/server': ['Config'],
  // The IM bot page maps connector failures with `instanceof ImConnectorError`; Status is a stateless constant of the
  // IM core peer the connector already requires.
  '@kinetick-labs/kh-im-connector': ['ImConnectorError'],
  '@deepseek-ai/cordis-plugin-im-core': ['Status'],
  // The forge panel matches ctx.fs failures with `instanceof FsError`.
  '@kinetick-labs/kh-fs': ['FsError'],
  '@kinetick-labs/kh-scope': ['carrierKeyOf', 'createScope', 'scopeChainOf', 'scopeOf', 'scopeTarget'],
  // The Kinetick chat importer writes its seed header with the installed Session format version.
  // The side conversation's log offsets follow the installed Session log's event validation.
  // The Session Store declares the definition package as a peer: it checks, folds, and forks logs with the installed copy.
  '@kinetick-labs/kh-session': [
    'SESSION_FORMAT_VERSION', 'SessionLogOffset',
    'MESSAGE_PROJECTION_EVENT_TYPES', 'SessionSeq', 'assertSourceEventReferences', 'checkSessionLog',
    'deriveEventMessage', 'needsInheritedSeedMarker', 'validateSessionEventData', 'validateSurfaceMetadata',
  ],
  // appendPluginRecord writes through the Session class's private log; pluginRecordOf is stateless.
  // The Kinetick chat importer validates its seed with the installed Session log validation before storing it.
  '@kinetick-labs/kh-session-store': ['appendPluginRecord', 'pluginRecordOf', 'validateSessionLog'],
  '@kinetick-labs/kh-session-persistence': ['SessionPersistenceNotFoundError'],
  // The side conversation's fork matches a missing source with `instanceof` against the installed query's error class.
  '@kinetick-labs/kh-session-query': ['SessionQueryError'],
  // Imported titles follow the installed title service's normalization.
  '@kinetick-labs/kh-session-title': ['normalizeSessionTitle'],
  // Error classes have instance identity; CUA and Liveshare throw the registry's own copy so `instanceof` against it matches.
  '@kinetick-labs/kh-tools': ['defineTool', 'ToolArgsError', 'ToolContextUnavailableError', 'RUN_CODE_NAME'],
  // Readers recognize a deadline's TimeoutReason only by `instanceof` against their own copy.
  '@kinetick-labs/kh-timeout': ['deadline', 'timeoutOf'],
  // Imported web tool results must render exactly like the installed web tools' results and cards.
  '@kinetick-labs/kh-tool-web': ['fetchMetaFromValue', 'formatFetchOutput', 'formatSearchOutput', 'searchMetaFromValue'],
} as const satisfies HostDependencyExports

/** Exact import specifier to reviewed runtime exports. */
type HostDependencyExports = Readonly<Record<string, readonly string[]>>

/** Complete configurable input to package dependency classification. */
export interface PackageDependencyPolicy {
  readonly clientFaceInclude: readonly string[]
  readonly clientFaceExclude: readonly string[]
  readonly hostPackages: readonly string[]
  readonly requiredServicePeers?: Readonly<Record<string, readonly string[]>>
  readonly configurationOnlyDevDependencies: Readonly<Record<string, readonly string[]>>
  readonly bundledHostImports: Readonly<Record<string, readonly string[]>>
  readonly duplicateSafePackages?: readonly string[]
  readonly safeHostDependencyExports: HostDependencyExports
  readonly peerRequiredHostExports: HostDependencyExports
}

/** Repository dependency policy consumed by verification and benchmarking. */
export const PACKAGE_DEPENDENCY_POLICY: PackageDependencyPolicy = {
  clientFaceInclude: CLIENT_FACE_INCLUDE,
  clientFaceExclude: CLIENT_FACE_EXCLUDE,
  hostPackages: HOST_DEPENDENCY_PACKAGES,
  requiredServicePeers: REQUIRED_SERVICE_PEERS,
  configurationOnlyDevDependencies: CONFIGURATION_ONLY_DEV_DEPENDENCIES,
  bundledHostImports: BUNDLED_HOST_IMPORTS,
  duplicateSafePackages: DUPLICATE_SAFE_PACKAGES,
  safeHostDependencyExports: SAFE_HOST_DEPENDENCY_EXPORTS,
  peerRequiredHostExports: PEER_REQUIRED_HOST_EXPORTS,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Whether a package manifest declares a dynamically loaded Client entry. */
export function hasClientDeclaration(khField: unknown): boolean {
  return isRecord(khField) && Object.hasOwn(khField, 'client')
}
