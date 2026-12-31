# Loadable Harness plugin packages

This file is GENERATED from workspace manifests (`scripts/gen-plugin-packages.ts`) and verified fresh by `pnpm run verify-plugin-packages` (part of `doc-sync`); do not edit it by hand.

Every package below exports a Cordis plugin that a bundle patch can name in a Loader row. `Config` marks packages whose row accepts a `config` mapping; read the mounted schema from `Config.listConfigs` through `cordis_inspect` (filter by `name`, then query the `entry` id) when available, otherwise from the package README. Packages under `experimental` are pre-stable.

## account

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-deepseek-account` | yes | Sign in to Kinetick and manage account credentials and notifications |
| `@kinetick-labs/kh-deepseek-auth` | no | Kinetick request authentication (ctx.deepseekAuth): choose between the API key and the account sign-in for one Kinetick API request and release its headers |
| `@kinetick-labs/kh-deepseek-chat-import` | yes | Import Kinetick chat exports as stored Sessions in a chosen Workspace |

## acp

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-acp` | yes | Automation-only Agent Client Protocol server for driving Kinetick Harness agents over JSON-RPC stdio |

## api

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-api-gateway` | yes | Typert Remote Host dispatcher and Client API endpoint |
| `@kinetick-labs/kh-api-job-controller` | yes | Job Remote observation stream and the reference-counted client job-output service |
| `@kinetick-labs/kh-api-remote-access` | no | Method-level Remote access control for non-owner Peers and the per-Peer access snapshot |
| `@kinetick-labs/kh-api-remotes` | no | Remote BFF assembly for application-selected Host capabilities |
| `@kinetick-labs/kh-api-session-controller` | yes | Session Remote commands, cold reads, and live control transport |
| `@kinetick-labs/kh-api-settings-controller` | yes | Remote owner for the configuration surfaces over the settings-domain seams |
| `@kinetick-labs/kh-api-terminal-controller` | yes | Session-owned interactive terminals with shell discovery, screen recovery and typed Remote control |
| `@kinetick-labs/kh-api-workspace-controller` | yes | Workspace Remote commands and reconnect-safe state transport |
| `@kinetick-labs/kh-api-workspace-files` | yes | Workspace file service and Client resource provider: bounded reads, directory listing, and live metadata over the workspaceFiles Remote namespace, plus verified native desktop opening over desktopFiles |

## attachment

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-attachment-local` | yes | Private content-addressed KH_HOME attachment storage |

## boot

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-config-editor` | no | Persist plugin configuration through profile patches and Loader reconciliation |
| `@kinetick-labs/kh-hmr` | yes | Coordinated module and profile configuration hot reload |
| `@kinetick-labs/kh-plugin-manager` | yes | Current-profile plugin and bundle management shared by kh CLI, Web and agent tools |
| `@kinetick-labs/kh-plugin-market` | yes | Configured plugin market indexes for the Web Discover page and the plugin_market agent tool |
| `@kinetick-labs/kh-remote-config` | yes | Periodic remote configuration retrieval with persistent validated snapshots |

## browser-use

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-browser-use` | no | Exclusive named browser-use provider registration |

## bundle

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-acp-app` | no | The kh ACP profile bundle: automation-only JSON-RPC stdio and process lifecycle over kh-base |
| `@kinetick-labs/kh-headless` | yes | The kh one-shot bundle: a direct core Agent/Session runner over kh-base with no Host, HTTP, or browser layer |
| `@kinetick-labs/kh-sdk-app` | yes | The kh SDK profile bundle: stdio JSON-RPC serving and process lifecycle over kh-base |
| `@kinetick-labs/kh-web-app` | yes | The kh browser-surface bundle: the web patch layer over kh-base plus the runtime glue plugin (frontend dist serving, bash runtime variables, URL line) |

## client

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-client-commands` | no | Client command service definition and registration lifecycle for commands and decorations |
| `@kinetick-labs/kh-client-config` | no | Types of browser-synced plugin configuration |
| `@kinetick-labs/kh-client-connection` | yes | Authenticated RPC transport and generation lifecycle |
| `@kinetick-labs/kh-client-file-upload` | no | Agent-scoped browser file upload, streaming intake, and staged receipt service |
| `@kinetick-labs/kh-client-hmr` | yes | Web client graph and rebuilt-bundle delivery over an authenticated Remote stream |
| `@kinetick-labs/kh-client-input-trigger` | no | Client input trigger detection, candidate sources and per-session pick routing |
| `@kinetick-labs/kh-client-locale` | no | Locale plugin: Host-backed preference, extensible language catalog, browser fallback, and typed built-in dictionaries |
| `@kinetick-labs/kh-client-modules` | no | Client module system, dual-face: node half composes the __KH_BOOT__ entry graph (incremental kh.client scan, bundle route, index tap, webPlugins service); browser half is the lazy-CJS module table the vendored cordis Loader consumes as its internal seam |
| `@kinetick-labs/kh-client-remote-connection` | yes | QR login, private login links, and owner-approved browser pairing |
| `@kinetick-labs/kh-client-resources` | no | Unified client resource model: protocol-registered providers turn URL addresses into live values, consumed through the useResource global standard hook |
| `@kinetick-labs/kh-client-script-realm` | no | Direct-reference script environments and Cordis-owned provider registration |
| `@kinetick-labs/kh-client-script-realm-iframe` | no | Optional iframe ScriptRealm provider |
| `@kinetick-labs/kh-client-shortcuts` | yes | Application keyboard command registry and physical-key routing |
| `@kinetick-labs/kh-client-ui-account-notifications` | yes | Display account notifications and refresh localized content |
| `@kinetick-labs/kh-client-ui-action-cards` | no | Action cards below completed answers: the shared card frame, kind bodies and the layer that hides the answer blocks offering them |
| `@kinetick-labs/kh-client-ui-agent-preset` | no | Agent-preset surfaces: the default for later sessions, this session's seat, and the composition editor |
| `@kinetick-labs/kh-client-ui-agent-team` | no | Web shared task board for a subagent tree |
| `@kinetick-labs/kh-client-ui-approval` | no | Approval composer takeover over the scoped Remote Event waterfall |
| `@kinetick-labs/kh-client-ui-attachment` | no | Dynamic attachment presentation plugin for conversation input, message-image, and trajectory image slots |
| `@kinetick-labs/kh-client-ui-brand-official` | no | Official Kinetick Harness brand artwork and click-triggered home background |
| `@kinetick-labs/kh-client-ui-chat` | no | Chat Conversation target, node definitions, renderers, and details surface |
| `@kinetick-labs/kh-client-ui-code-viewer` | no | Read-only CodeMirror code viewer: provider of the `code.viewer` Component Factory with syntax highlighting, search, and copy |
| `@kinetick-labs/kh-client-ui-commands` | no | Client command surface: global directory cache, '/' source, three command UI kinds, popupSelect registry |
| `@kinetick-labs/kh-client-ui-connector-account` | no | Connector account surfaces: the Host registry CLI app plugins and MCP connectors register their accounts with, and the Plugins page section, title tag, activation prompt, and notices it serves over one Remote |
| `@kinetick-labs/kh-client-ui-context-menu` | yes | Typed, plugin-extensible context menus with captured targets and shared Web presentation |
| `@kinetick-labs/kh-client-ui-conversation` | no | Target-neutral Conversation assembly, shell, composer, queue, and view navigation |
| `@kinetick-labs/kh-client-ui-creation-recommendations` | no | Body of the personalized page card: location choice, creation progress, Undo and Restore |
| `@kinetick-labs/kh-client-ui-deliverables` | no | Changed-files card with per-file comparison tabs, delivery cards, and clickable final-response file references for Web |
| `@kinetick-labs/kh-client-ui-device-info` | no | On-demand browser device information from User-Agent and browser APIs |
| `@kinetick-labs/kh-client-ui-directory-picker-browse` | no | In-app directory browsing surface: provider of the `directory.browser.web` Component Factory, rendering the host's listing and creation primitives |
| `@kinetick-labs/kh-client-ui-directory-picker-native` | no | Native directory-picker surface: provider of the `directory.browser.native` Component Factory, a renderless driver of the local Desktop or Host OS chooser |
| `@kinetick-labs/kh-client-ui-dockkit` | no | Docking layout kit: split-tree engine with invertible operations, and the React components that render and drive it (zero cordis) |
| `@kinetick-labs/kh-client-ui-entry-customization` | no | Customize plugin entries in the left sidebar, conversation views, and right sidebar, and quickly create new plugins. |
| `@kinetick-labs/kh-client-ui-file-actions` | no | Original-file saving and image clipboard actions for Web and Desktop |
| `@kinetick-labs/kh-client-ui-file-drag` | no | Application-owned file drag transfers and localized failure feedback |
| `@kinetick-labs/kh-client-ui-goal` | no | Session goal surface: GoalBar docked above the composer, read from the goal session projection |
| `@kinetick-labs/kh-client-ui-input-trigger` | no | Localized candidate menu for '/' and '@' input triggers |
| `@kinetick-labs/kh-client-ui-jobs` | no | Session panel background-job list with on-demand streaming record panels |
| `@kinetick-labs/kh-client-ui-layout` | no | Shell plugin: three-column AppFrame with drag handles, ctx.layout viewing-state service (navigation + panels) |
| `@kinetick-labs/kh-client-ui-message-feedback` | no | The Web feedback surface: per-message Like/Dislike in the assistant-message action strip and the feedback dialog behind both ratings and /feedback, backed by the messageFeedback and sessionFeedback Host Remotes |
| `@kinetick-labs/kh-client-ui-model-selection` | no | Model selection over the shared model catalog, Session projection, and session.selectModel |
| `@kinetick-labs/kh-client-ui-open-in-app` | no | Session application submenus and native opening controls for directories and previewed files |
| `@kinetick-labs/kh-client-ui-permission-presets` | no | Permission surfaces: a new-session default in General settings and a current-session /permission popup over the permissions projection |
| `@kinetick-labs/kh-client-ui-plan` | no | Plan mode controls, persistent transcript plan cards, and sidebar Markdown previews |
| `@kinetick-labs/kh-client-ui-plugin-manager` | yes | Plugin management for the kh web client: the sidebar Plugins panel installs, enables, disables, retries, and composes installed plugin packages |
| `@kinetick-labs/kh-client-ui-plugin-market` | no | Discover tab of the kh web Plugins page: browse configured plugin market indexes and install their bundles |
| `@kinetick-labs/kh-client-ui-plugin-recommendations` | no | Official plugin card body with catalog text and enabling |
| `@kinetick-labs/kh-client-ui-primitives` | no | Pure React atoms for the kh web UI: controls, icons, markdown, and JSON inspectors (zero cordis) |
| `@kinetick-labs/kh-client-ui-react` | no | React, React DOM, and TanStack Virtual, provided to the browser module table by one replaceable row |
| `@kinetick-labs/kh-client-ui-reference` | no | Unified Web @file and @session reference source |
| `@kinetick-labs/kh-client-ui-renderer` | no | Browser UI renderer: React slot bindings, ctx.uiRenderer, and the assembled application root |
| `@kinetick-labs/kh-client-ui-responsive` | no | Window media-query answers and mobile-device detection for every Web Client Slot component |
| `@kinetick-labs/kh-client-ui-schedule` | no | Host task management page and Session reminder catalog |
| `@kinetick-labs/kh-client-ui-secret-mask` | no | Web display masking for recognized credentials in sent user text |
| `@kinetick-labs/kh-client-ui-session` | no | Session Controller adapter for React and session-scoped slots |
| `@kinetick-labs/kh-client-ui-session-panel` | no | Floating Session panel opened from the Session header, composed of sections that plugins register |
| `@kinetick-labs/kh-client-ui-session-status` | no | Client Session status table over Host reading records: running state, the effective pending interaction, and read or unread reminders shared by clients of one Host |
| `@kinetick-labs/kh-client-ui-settings` | no | Settings domain base plugin: shared configuration forms and the canonical settings slot-type contract |
| `@kinetick-labs/kh-client-ui-settings-account` | yes | Account profile, Platform sign-out and billing links, and the desktop introduction |
| `@kinetick-labs/kh-client-ui-settings-agent-loop` | no | Settings page of the agent loop on the kh web client's Plugins page: the parallel tool-call cap of the agent-loop namespace |
| `@kinetick-labs/kh-client-ui-settings-general` | no | Settings ownerless-copy and product onboarding plugin: the General section, shell trigger/header chrome content, settings dictionaries, and the versioned welcome notice |
| `@kinetick-labs/kh-client-ui-settings-models` | yes | Models settings and shared product-onboarding dialogs over existing settings and credential joins |
| `@kinetick-labs/kh-client-ui-settings-shell` | no | Settings page of the shell executor on the kh web client's Plugins page: the command timeout and the per-stream output cap of the shell namespace |
| `@kinetick-labs/kh-client-ui-settings-subagent` | no | Settings page of Subagent delegation on the kh web client's Plugins page: recursion depth, parallel capacity, the default Subagent model, and the models agents may choose for subagents |
| `@kinetick-labs/kh-client-ui-settings-web-search` | no | Settings page for web search and fetch on the kh web client's Plugins page: the Search and Fetch provider menus, the Kinetick Search API result count, Kinetick Search and Fetch API billing, and legacy Messages search settings |
| `@kinetick-labs/kh-client-ui-shortcuts` | no | Keyboard shortcut reference, recording, and local preference editing |
| `@kinetick-labs/kh-client-ui-sidebar` | no | Sidebar plugin: session multi-level tree, search, grouping, state dots |
| `@kinetick-labs/kh-client-ui-sidebar-browser` | no | Sandboxed Web browser tabs for the right Sidebar |
| `@kinetick-labs/kh-client-ui-sidebar-documentpreview` | yes | Extensible Sidebar previews for Office documents, spreadsheets, Markdown, code, images, PDF, HTML, and plain text |
| `@kinetick-labs/kh-client-ui-sidebar-files` | no | The workspace files page and one workspace directory tree per pane beside docked and floating file previews, listed lazily over the workspaceFiles Remote namespace |
| `@kinetick-labs/kh-client-ui-sidebar-right` | no | Right Sidebar: the docking surface's session-bound state, its panel and header expand control, and the navigation service over it |
| `@kinetick-labs/kh-client-ui-sidebar-terminal` | no | Interactive shell tabs for the right Sidebar |
| `@kinetick-labs/kh-client-ui-skill` | no | Web skill references and the dedicated skill tool row |
| `@kinetick-labs/kh-client-ui-slots` | no | Slot registry pure core: typed ordinary Slots and reusable Component Factories, derived props, Store seats, and renderer installation |
| `@kinetick-labs/kh-client-ui-subagent` | no | Subagent conversation catalog, continuation routing UI, and '@' reference source |
| `@kinetick-labs/kh-client-ui-theme` | yes | Theme plugin: Host bootstrap for the pre-plugin palette; ThemeRuntime for light/dark/system state and icon replacements; --dsw-* token styles and Appearance settings row |
| `@kinetick-labs/kh-client-ui-tool` | no | Client Tool call-tree renderer and keyed per-tool presentation slot |
| `@kinetick-labs/kh-client-ui-trajectory` | yes | Trajectory event ledger and timing overview with live tool-result inspection |
| `@kinetick-labs/kh-client-ui-user-questions` | no | Web ask_user_question composer takeover and plan-review presentation UI |
| `@kinetick-labs/kh-client-ui-workspace` | no | Workspace picker plugin: one WorkspacePicker registered into the sidebar and empty-state workspace slots |

## compaction

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-command-compact` | no | Human-facing slash command for explicit session compaction |
| `@kinetick-labs/kh-compaction-basic` | yes | Token-meter-driven compaction policy and LLM summarization backend for the Kinetick Harness |
| `@kinetick-labs/kh-compaction-image-offload` | no | Durable image offload for image-capable routes: replace over-budget request images with placeholders and retry |
| `@kinetick-labs/kh-compaction-tool-result-pruner` | yes | Replay-safe model-free head/middle/tail pruning for tool-result surface nodes |

## computer-use

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-app-cast` | yes | Agent application casting through Desktop shared textures |
| `@kinetick-labs/kh-computer-use` | no | Exclusive named computer-use provider registration |
| `@kinetick-labs/kh-cua` | yes | Shared Computer Use application objects, authorization, and logged tool execution |
| `@kinetick-labs/kh-cua-animations` | yes | Border and pointer animations on the windows that Computer Use operates |
| `@kinetick-labs/kh-cua-macos` | yes | macOS native provider for shared Computer Use application and window objects |
| `@kinetick-labs/kh-cua-mcp` | yes | Computer Use as an MCP stdio server: a kh profile bundle that exposes cua_run_code to external agent harnesses |
| `@kinetick-labs/kh-cua-windows` | yes | Windows C# computer use through shared application and window objects |

## connector

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-cli-account` | yes | Host Service of CLI app plugins: each plugin registers its third-party CLI and account, and the Service gives the model the CLI's absolute path, runs one account operation at a time, and shows the account on the Plugins page |
| `@kinetick-labs/kh-dingtalk` | yes | DingTalk plugin: the official dws CLI with its skills, and sign-in from the Plugins page |
| `@kinetick-labs/kh-feishu` | yes | Feishu plugin: the official lark-cli with its embedded skills, and account connection from the Plugins page |
| `@kinetick-labs/kh-linear` | yes | Linear plugin: Linear's hosted MCP server, authorized through the shared MCP manager |
| `@kinetick-labs/kh-notion` | yes | Notion plugin: Notion's hosted MCP server, authorized through the shared MCP manager |
| `@kinetick-labs/kh-tencent-docs` | yes | Tencent Docs plugin: Tencent Docs' hosted MCP server, authorized through the shared MCP manager |
| `@kinetick-labs/kh-tencent-meeting` | yes | Tencent Meeting plugin: the official tmeet with its skill, and account connection from the Plugins page |
| `@kinetick-labs/kh-upstream-skills` | yes | Host Service of CLI app plugins: each plugin registers its entry skill and a pinned directory of the vendor's GitHub repository, and the Service downloads that directory into the KH cache and lists the entry skill over it |
| `@kinetick-labs/kh-wecom` | yes | WeCom plugin: the official wecom-cli with its skills, and authorization from the Plugins page |

## context

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-agent-instructions` | yes | Workspace context loader for AGENTS.md/CLAUDE.md instruction files |
| `@kinetick-labs/kh-file-reference-local` | yes | ctx.fileReferences provider with bounded fuzzy indexes over the local filesystem or the selected execution host |
| `@kinetick-labs/kh-harness-dev-context` | no | Model context naming the Kinetick Harness checkout and Web GUI URL without letting either change the system prompt |
| `@kinetick-labs/kh-latest-reminder` | yes | Durable per-turn user metadata in the Kinetick chat application's reminder format |
| `@kinetick-labs/kh-progress-updates` | no | Prompt the agent to report progress at natural checkpoints. |
| `@kinetick-labs/kh-session-reference` | yes | Cross-session snapshot references and durable untrusted model context (ctx.sessionReferenceResolver) |
| `@kinetick-labs/kh-time-context` | yes | Durable per-step context with the current time and elapsed time |
| `@kinetick-labs/kh-tmux-context` | yes | Opt-in durable per-step context with this agent's tmux pane and window location |
| `@kinetick-labs/kh-working-directory-context` | yes | Session working directory validation and runtime context |

## core

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-agent` | no | Agent interface, registry, initiator scope, and event vocabulary for the Kinetick Harness |
| `@kinetick-labs/kh-agent-default-model` | yes | Default model selection shared by Agent entry points |
| `@kinetick-labs/kh-agent-loop` | yes | The concrete agent loop plugin for the Kinetick Harness |
| `@kinetick-labs/kh-session-store` | no | Event-sourced session store for the Kinetick Harness: the plugin that provides ctx.sessions |
| `@kinetick-labs/kh-system-prompt` | yes | System prompt assembly registry for the Kinetick Harness |
| `@kinetick-labs/kh-tool-registry-native` | yes | Native tool registry plugin |
| `@kinetick-labs/kh-tool-registry-ptc` | yes | PTC program execution, tool bindings, and generated SDK prompts |
| `@kinetick-labs/kh-tools` | no | Tool registry and execution pipeline for the Kinetick Harness |

## credentials

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-authorization` | no | Authorization seam (ctx.authorization): plugin-owned flows that obtain a credential through a conversation with the human |
| `@kinetick-labs/kh-credentials-local` | yes | File-backed credentials provider ($KH_HOME/.env under the live process environment) for the Kinetick Harness |

## deliverables

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-deliverable-file-references` | no | Shared model guidance for file links and deliverables across Kinetick Harness hosts |
| `@kinetick-labs/kh-tool-present` | yes | Explicit workspace file delivery declarations for the Kinetick Harness |
| `@kinetick-labs/kh-workspace-changes` | yes | Per-turn workspace file changes recorded from git working-tree snapshots and whole-file captures, with per-file comparisons, for the Kinetick Harness |

## document

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-office-kit` | yes | Shared Office rendering, conversion, and recalculation with bounded queues and caching |
| `@kinetick-labs/kh-tool-document` | yes | Model-facing Office tools for rendering, converting, and recalculating documents |

## experimental

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-client-ui-connectors` | no | Plugins page tab that lists, installs, and opens the official connectors and manages custom MCP servers |
| `@kinetick-labs/kh-client-ui-exec-host` | yes | Workspaces of folders on registered execution hosts, whose Sessions run their tool calls there |
| `@kinetick-labs/kh-client-ui-im-connector` | no | IM bots page in the sidebar: add Feishu/Lark or QQ bots by QR code or credentials in a dialog, edit access and dispatch, check readiness |
| `@kinetick-labs/kh-client-ui-office-frame-forwarding` | yes | Experimental Desktop Office native read-only preview |
| `@kinetick-labs/kh-client-ui-read-aloud` | no | Read assistant replies aloud from the message action row |
| `@kinetick-labs/kh-client-ui-sidechat` | no | Branch the conversation at its current point into a side conversation that opens in the right Sidebar |
| `@kinetick-labs/kh-client-ui-slot-inspector` | no | Experimental Slot and Factory tree inspector tab in the Developer tools bottom panel |
| `@kinetick-labs/kh-client-ui-worktree` | no | New Session option that starts a Session in a Git worktree, with its creation card and the worktree row settings |
| `@kinetick-labs/kh-exec-host` | yes | Runs tool-owned functions in provider-managed execution processes, with calls back to host handlers |
| `@kinetick-labs/kh-exec-host-local` | yes | Local execution host provider using a managed Node process |
| `@kinetick-labs/kh-exec-host-policy` | yes | Limits the tool calls of a Session to the execution hosts added for it and lets the model switch among them |
| `@kinetick-labs/kh-exec-host-ssh` | yes | OpenSSH transport for the execution host, with strict host-key checking |
| `@kinetick-labs/kh-exec-host-ssh-config` | yes | Execution hosts contributed from OpenSSH configuration aliases |
| `@kinetick-labs/kh-experimental-api-speech-to-text` | yes | Authenticated experimental speech transcription for browser clients |
| `@kinetick-labs/kh-experimental-auto-review` | no | Per-tool LLM authorization review for the Kinetick Harness Auto permission preset |
| `@kinetick-labs/kh-experimental-browser-use-chrome-devtools-mcp` | yes | Experimental per-Session Chromium browser tools through chrome-devtools-mcp |
| `@kinetick-labs/kh-experimental-browser-use-playwright-mcp` | yes | Experimental per-Session Chromium browser tools through @playwright/mcp |
| `@kinetick-labs/kh-experimental-browser-use-stagehand-native` | yes | Experimental Stagehand browser tools with separately configured native models |
| `@kinetick-labs/kh-experimental-claude-code-mods` | yes | Experimental bridge: load Claude Code mods (hooks modules) and run their hook chains on Kinetick Harness extension points |
| `@kinetick-labs/kh-experimental-client-ui-claude-code-mods` | no | Web band above the prompt for Claude Code mods: draws each session's mod tree and sends button presses back to the bridge |
| `@kinetick-labs/kh-experimental-client-ui-cot-translation` | yes | Optional machine translation of expanded reasoning, preserving original Session text |
| `@kinetick-labs/kh-experimental-client-ui-forge` | yes | Session panel entries for a Session's change requests and local changes, the review page, and their Host Remote |
| `@kinetick-labs/kh-experimental-client-ui-stats` | no | Per-turn and per-step context, timing, cache, and tool-cost table contributed as an experimental conversation View |
| `@kinetick-labs/kh-experimental-client-ui-voice-input` | no | Record speech and insert editable text into the conversation draft |
| `@kinetick-labs/kh-experimental-computer-use-cua-driver-mcp` | yes | Experimental computer use through an installed Cua Driver MCP executable |
| `@kinetick-labs/kh-experimental-computer-use-cua-driver-native` | no | Experimental computer-use provider embedding the Cua Driver native npm SDK |
| `@kinetick-labs/kh-experimental-forge` | yes | Provider-neutral change request registry with shared status polling |
| `@kinetick-labs/kh-experimental-forge-github` | yes | GitHub provider for the experimental forge registry, read through the GitHub CLI on the host |
| `@kinetick-labs/kh-experimental-forge-session` | yes | Binds change requests to the Session that created, pushed, or tracked them |
| `@kinetick-labs/kh-experimental-inspector` | yes | Experimental cross-realm CDP hub for Host debugging and Client Runtime inspection |
| `@kinetick-labs/kh-experimental-session-inspector` | no | Experimental virtualized Session log and live Chat group/node inspectors |
| `@kinetick-labs/kh-experimental-speech-to-text` | yes | Experimental speech recognition with independently selectable providers |
| `@kinetick-labs/kh-experimental-speech-to-text-sensevoice` | yes | Local SenseVoice ONNX transcription with a managed sherpa-onnx process |
| `@kinetick-labs/kh-experimental-subagent-oar` | yes | Experimental one-shot subagents through OAR runtimes |
| `@kinetick-labs/kh-experimental-tool-subagent-oar` | yes | Delegate standalone tasks to configured external subagent providers |
| `@kinetick-labs/kh-experimental-tool-worktree` | no | Model tool that creates and enters a new Git worktree |
| `@kinetick-labs/kh-experimental-translator` | yes | Machine translation with reusable Session results |
| `@kinetick-labs/kh-experimental-worktree` | yes | Creates Git worktrees for Sessions, starts a new Session in a requested worktree, and restores a removed one |
| `@kinetick-labs/kh-forge-gitlab` | yes | GitLab provider for the experimental forge registry, read and written through the GitLab CLI on the host |
| `@kinetick-labs/kh-hooks-claude-code` | yes | Bridge plugin: run a Claude Code hooks.json / settings hook config on the Kinetick Harness interception seams |
| `@kinetick-labs/kh-hooks-codex` | yes | Bridge plugin: run a Codex hooks.json hook config on the Kinetick Harness interception seams |
| `@kinetick-labs/kh-im` | yes | Platform-neutral IM host: intake, message store, im/message waterfall, hosted sessions, send funnel and output renderers |
| `@kinetick-labs/kh-im-connector` | no | IM bots created at run time: platform registration, bot records and secrets, adapter lifecycle and admission rules |
| `@kinetick-labs/kh-im-connector-lark` | no | Feishu / Lark bots for the IM connector: the lark platform, QR-code app registration and readiness checks |
| `@kinetick-labs/kh-im-connector-qq` | no | QQ official bots for the IM connector: the qq platform, QR-code bot binding and credential checks |
| `@kinetick-labs/kh-im-session-commands` | yes | Slash-command handling at the head of the kh-im message waterfall |
| `@kinetick-labs/kh-im-telegram-store` | no | Durable session storage of the Telegram IM adapter: authorization keys as credential records, update cursors and caches in a storage domain |
| `@kinetick-labs/kh-llm-mock` | yes | Keyless mock model route that answers every call with fixed text |
| `@kinetick-labs/kh-read-aloud` | yes | Experimental paced read-aloud of assistant replies for browser clients |
| `@kinetick-labs/kh-sandbox-policy-git` | no | Grants a Session that works in a linked Git worktree write access to its repository's Git directory |
| `@kinetick-labs/kh-session-auto-resume` | yes | Resume the Sessions a Host restart interrupted, asking first when the previous Host process stopped soon after starting |
| `@kinetick-labs/kh-session-title-all-prompts-llm` | yes | All-user-messages LLM provider plugin for Kinetick Harness session titles |
| `@kinetick-labs/kh-skill-badge` | no | Bundled kh badge skill provider for Kinetick Harness |
| `@kinetick-labs/kh-speech-to-text-deepseek` | yes | Kinetick speech recognition through the /v1/tools/asr API, authenticated by the Kinetick account or API key |
| `@kinetick-labs/kh-terminal-panel` | yes | Persistent Agent terminals shown in the Web sidebar, plus read-only access to the user's terminals |
| `@kinetick-labs/kh-text-to-speech` | yes | Experimental speech synthesis with independently registered providers |
| `@kinetick-labs/kh-text-to-speech-deepseek` | yes | Kinetick speech synthesis through the /v1/tools/tts API, authenticated by the Kinetick account or API key |
| `@kinetick-labs/kh-timeline` | yes | Replace Todo in long-running sessions with task trees, a live progress bar, and timed reports |
| `@kinetick-labs/kh-tool-exec-host` | yes | Lets the model switch the host that tool calls run on among registered execution hosts |
| `@kinetick-labs/kh-tool-session-query` | yes | Workspace-authorized model-facing session history search, trace, and event read tools |
| `@kinetick-labs/kh-tool-terminal` | yes | Six model-facing persistent PTY tools with owner isolation and generic background-job integration |
| `@kinetick-labs/kh-webhook` | no | Fire-and-forget webhook rule runtime that creates Workspace-backed Kinetick Harness Sessions |
| `@kinetick-labs/kh-webhook-github` | yes | Signed GitHub HTTP webhook adapter for the Kinetick Harness webhook runtime |

## extensions

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-client-ui-cordis` | no | Cordis dynamic-plugin definition card: the keyed cordis_define tool row with its run/stop switch |
| `@kinetick-labs/kh-cordis-client-runner` | no | Browser half of dynamic dual-half plugin packages: event subscription, closure evaluation, guard facade, and loader entries |
| `@kinetick-labs/kh-cordis-host-runner` | yes | Dynamic package definition registry, host-half sandbox lifecycle, and invoke handler table for model-mounted dual-half packages |
| `@kinetick-labs/kh-creation-recommendations` | no | Create persistent removable interface plugins from explicit conversation needs |
| `@kinetick-labs/kh-plugin-recommendations` | no | Official plugin suggestions with explicit user activation and persistent conversation decisions |
| `@kinetick-labs/kh-tool-cordis` | no | Read-only runtime API inspection for Harness plugin development |

## feedback

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-command-feedback` | no | Log-only session feedback: the record event, the sessionFeedback Host Remote, and the human-facing slash command |
| `@kinetick-labs/kh-message-feedback` | yes | Canonical Session-log ratings and notes for finalized assistant messages |

## fs

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-fs-local` | yes | Local-filesystem implementation of the Kinetick Harness filesystem seam (ctx.fs) |
| `@kinetick-labs/kh-fs-observation-policy` | no | File-context policy plugin for the Kinetick Harness — observed-state, read-before-edit, and version-guarded write/edit added over the ctx.fs provider seam through the fs/* event gate (no service API) |
| `@kinetick-labs/kh-fs-sandbox` | yes | Sandbox-enforcing implementation of the Kinetick Harness filesystem seam: fences write/edit by the per-call sandbox mode (read-only denies mutation, workspace-write contains it to the workspace + temp roots) while reads pass through |
| `@kinetick-labs/kh-tool-fs` | yes | Model-facing filesystem tools (read, write, edit) over the Kinetick Harness filesystem seam (ctx.fs) |
| `@kinetick-labs/kh-tool-fs-search` | yes | Model-facing filesystem discovery tools (glob, grep) backed by the packaged ripgrep binary (@vscode/ripgrep) |
| `@kinetick-labs/kh-tool-str-replace-editor` | yes | Model-facing view, create, literal replace, and line insert tool over the Harness filesystem service |

## goal

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-command-goal` | no | Human-facing slash command for persisted same-session goals |
| `@kinetick-labs/kh-goal` | yes | Event-sourced same-session goal state and lifecycle service for the Kinetick Harness |
| `@kinetick-labs/kh-goal-round-driver` | no | Race-fenced same-session goal-round driver |
| `@kinetick-labs/kh-tool-goal` | yes | Model-facing same-session goal tools with execution-time authority checks |

## guard

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-repeat-tool-reminder` | yes | Repeat-tool-call guard plugin: advisory reminders when an agent loops on identical tool calls |
| `@kinetick-labs/kh-tool-call-timeout-policy` | no | Tool-call timeout policy: a tools/execute wrapper that arms a per-tool deadline on exec.signal and returns TOOL_TIMEOUT when it wins |

## host

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-device-hub` | yes | Host device identities, authenticated presence, and the device directory |
| `@kinetick-labs/kh-host-authentication-desktop` | yes | Desktop private-channel authentication provider |
| `@kinetick-labs/kh-host-authentication-token` | yes | Default token authentication provider and HTTP cookie exchange |
| `@kinetick-labs/kh-host-directory-picker-auto` | no | Adaptive directory picker: resolves the host situation at boot, mounts the native or browse backend, and advertises that choice to its browser half, which fills ui-workspace's directory flows with the matching surface Factory |
| `@kinetick-labs/kh-host-directory-picker-browse` | yes | In-app browsing backend of the directory-picker seam (listing/creation primitives over the host filesystem) |
| `@kinetick-labs/kh-host-directory-picker-native` | no | Native-OS-chooser backend of the directory-picker seam for the Kinetick Harness web GUI host |
| `@kinetick-labs/kh-host-frontend-static` | yes | SPA dist server for the Web shell: owns the webserver fallback seat, serving explicit index entries and static assets with traversal rejection and 404 misses |
| `@kinetick-labs/kh-host-open-in-app` | yes | Host half of open-in-app: resolved application catalog, icons, and the launch endpoint as three webServer routes |
| `@kinetick-labs/kh-host-plugin-inventory` | no | Read-only Remote projection of current Cordis Loader plugin state |
| `@kinetick-labs/kh-host-webserver` | yes | Web route-registration plugin: HTTP and upgrade routes, per-Peer index transform taps, and static dist fallback |

## interaction

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-action-cards` | yes | Optional action cards below answers: card state, user actions and status notices |
| `@kinetick-labs/kh-commands` | no | Plugin-owned human command registry for Kinetick Harness UIs |
| `@kinetick-labs/kh-permission-presets` | yes | User-facing permission presets (ctx.permissionPresets) for the Kinetick Harness: one product-level Permissions select bundling the sandbox-mode and approval-policy knobs, written through to their own session events |
| `@kinetick-labs/kh-tool-ask-user` | yes | Model-facing ask_user_question tool over the ctx.userQuestions seam |
| `@kinetick-labs/kh-user-approval` | yes | User-approval seam (ctx.approval) for the Kinetick Harness: one-shot permission decisions dispatched to composed answerers over the approval/request waterfall, fail-closed by default |
| `@kinetick-labs/kh-user-questions` | no | Abstract user-questions seam (ctx.userQuestions) for asking the human during agent runs |

## jobs

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-jobs-local` | yes | Process-local implementation of the Kinetick Harness background job registry seam |
| `@kinetick-labs/kh-tool-jobs` | yes | Model-facing background job control tools (job_output, job_list, job_kill) over the ctx.jobs registry |

## llm

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-auxiliary-model` | yes | Select a model and reasoning effort for each auxiliary task |
| `@kinetick-labs/kh-cursor-plugin` | yes | Run Cursor as a Kinetick Harness model provider, with optional SDK and MCP tools for independent local or cloud agents |
| `@kinetick-labs/kh-deepseek-llm-api-extensions` | no | Additive request-field registry for the official Kinetick LLM API adapter |
| `@kinetick-labs/kh-llm` | no | Provider-neutral LLM service interface for the Kinetick Harness |
| `@kinetick-labs/kh-llm-deepseek-account` | yes | Kinetick account provider authentication and discovery |
| `@kinetick-labs/kh-llm-deepseek-api-key` | yes | Kinetick api-key provider authentication and discovery |
| `@kinetick-labs/kh-llm-pi-ai` | yes | pi-ai-backed Kinetick adapter for the Kinetick Harness LLM seam (design-verification twin of kh-llm-deepseek) |
| `@kinetick-labs/kh-llm-retry` | yes | Provider-routed LLM request retry policy for the Kinetick Harness |
| `@kinetick-labs/kh-token-meter` | yes | Replay-aware token measurement service (ctx.tokenMeter) for the Kinetick Harness |

## lsp

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-lsp` | no | Abstract LSP capability seam (ctx.lsp) for the Kinetick Harness — language-server provider registry keyed by branded id and extension mapping, order-independent per-query selection, normalized definition/references/implementation/hover requests and results, and the LspError taxonomy |
| `@kinetick-labs/kh-lsp-stdio` | yes | Generic stdio language-server provider for the Kinetick Harness LSP capability seam (ctx.lsp) — spawns configured servers, translates JSON-RPC, and serves transient-open goToDefinition/findReferences/goToImplementation/hover queries in the host filesystem namespace |
| `@kinetick-labs/kh-tool-lsp` | yes | Model-facing lsp tool over the Kinetick Harness LSP capability seam (ctx.lsp) — one read-only tool with goToDefinition/findReferences/goToImplementation/hover operations, one-based UTF-16 cursor coordinates, bounded location rendering, and hover normalization |

## mcp

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-mcp-account` | no | MCP connector accounts on the Plugins page: each connector's OAuth server in the connector account registry, authorized through the MCP manager |
| `@kinetick-labs/kh-mcp-client` | yes | MCP client bridge: connects to MCP servers and registers their tools on ctx.tools |
| `@kinetick-labs/kh-mcp-manager` | yes | MCP server manager: a settings-driven fleet of mcp-client instances with runtime status, restart, and probe |
| `@kinetick-labs/kh-mcp-resources` | no | Scoped MCP resource discovery and reading through shared model tools |

## plan

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-plan-mode` | yes | Logged per-agent plan mode with deployment guidance, a direct slash command, and a user-reviewed exit |

## preset

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-agent-preset` | yes | Declare an Agent capability composition in Cordis YAML |
| `@kinetick-labs/kh-agent-preset-registry` | yes | Declarative Agent preset registry and profile-backed editing |
| `@kinetick-labs/kh-persona` | yes | Composition-authored deployment persona section for the Kinetick Harness |

## ptc-runtime

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-ptc-runtime-node` | yes | Node PTC execution with scoped REPL evaluator and retained state |

## sandbox

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-sandbox-local` | yes | Local process-sandbox backends for the Kinetick Harness sandbox seam: bwrap, the npm-distributed landlock-run launcher, macOS Seatbelt, or the Windows ACL restricted-token runner — functionally probed, fail-closed |
| `@kinetick-labs/kh-sandbox-policy` | yes | Per-call sandbox policy resolver and current model context: deployment fallbacks plus each session's mode and workspace root, shared by every enforcing capability family |

## schedule

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-schedule` | yes | Host-wide durable reminders with shared management and delivery to existing or new Sessions |
| `@kinetick-labs/kh-tool-schedule` | no | Model-facing scheduled task tools (schedule_create, schedule_list, schedule_view, schedule_edit) over the Host ctx.schedule service |

## sdk

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-sdk-jsonrpc-server` | yes | Stdio JSON-RPC server plugin for out-of-process Kinetick Harness SDK clients |

## session

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-message-quotes` | no | Selected-text quotation and Markdown blockquote presentation |
| `@kinetick-labs/kh-session-checkpoint-policy` | no | Semantic session durability checkpoints before model requests and tool side effects |
| `@kinetick-labs/kh-session-data-persisted` | no | Persisted SessionData service (ctx.sessionData): in-memory Session logs stored through the mounted session persistence backend |
| `@kinetick-labs/kh-session-environment` | no | Records the saved environment a Session follows, keeps the Session's other directories in step with it, grants workspace-write under them, and lists them in the model context |
| `@kinetick-labs/kh-session-persistence-jsonl` | yes | JSONL durable session persistence backend for the Kinetick Harness |
| `@kinetick-labs/kh-session-persistence-sqlite` | yes | SQLite Session event storage backend for the Kinetick Harness |
| `@kinetick-labs/kh-session-projection` | no | Session-projection seam: the merge-extensible projection type table, the provider contract, and the ctx.sessionProjections registry serving whole current values of log-derived per-session state |
| `@kinetick-labs/kh-session-projection-cache` | yes | Persisted projection cache (ctx.sessionProjectionCache): durable per-session checkpoint records on the session_projcache storage domain (per-record layout), throttled write-behind, and the cached listing read |
| `@kinetick-labs/kh-session-stats` | no | Whole-log conversation counts and wall times projection (sessionStats) for the Kinetick Harness |
| `@kinetick-labs/kh-session-title` | yes | Log-backed session title service and provider registry for the Kinetick Harness |
| `@kinetick-labs/kh-session-title-first-prompt-llm` | yes | First-message LLM provider plugin for Kinetick Harness session titles |
| `@kinetick-labs/kh-session-turn-outline` | no | Whole-log turn outline projection (turnOutline) for the Kinetick Harness |
| `@kinetick-labs/kh-tool-session-control` | no | Send model-authored messages to ordinary Web Sessions with acceptance receipts |
| `@kinetick-labs/kh-working-directory` | yes | Session working directories with durable changes and change notices |

## session-query

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-session-log-export` | yes | Web Session-log ZIP export and Session Markdown copy |
| `@kinetick-labs/kh-session-query-sqlite` | yes | Concrete ctx.sessionQuery backend with SQLite FTS5 search |
| `@kinetick-labs/kh-tool-session-list` | no | Read-only paginated Workspace and Session metadata tools |

## session-search

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-session-search-sqlite` | yes | SQLite FTS5 trigram session search over Sessions read through ctx.sessionPersistence, with folded substring matching and highlighted excerpts |

## settings

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-settings` | no | Abstract user-settings seam (ctx.settings) for the Kinetick Harness |

## shared-texture

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-frame-forwarding` | yes | Native frame forwarding: transferable channels whose producer processes present frames through Desktop shared textures |
| `@kinetick-labs/kh-shared-texture` | no | Host and Client shared-texture Cordis services (ctx.sharedTexture) and renderer bridge types |

## shell

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-bash-local` | yes | Local-subprocess implementation of the Kinetick Harness bash executor seam |
| `@kinetick-labs/kh-bash-sandbox` | yes | Sandbox-consuming implementation of the Kinetick Harness bash executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@kinetick-labs/kh-pwsh-local` | yes | Local PowerShell implementation of the Kinetick Harness bash executor seam |
| `@kinetick-labs/kh-pwsh-sandbox` | yes | Sandbox-consuming implementation of the Kinetick Harness PowerShell executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@kinetick-labs/kh-shell-env` | yes | Tool-independent managed KH_* shell environment registry |
| `@kinetick-labs/kh-tool-bash` | yes | Model-facing bash tool with optional generic background-job and sandbox-escalation support |
| `@kinetick-labs/kh-tool-bash-persistent` | yes | Model-facing owner-scoped persistent Bash tool backed by the Harness PTY service |
| `@kinetick-labs/kh-tool-pwsh` | yes | Model-facing pwsh tool over the bash executor seam |
| `@kinetick-labs/kh-tool-pwsh-persistent` | yes | Model-facing owner-scoped persistent PowerShell tool backed by the Harness PTY service |

## skill

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-skill` | yes | Agent skill provider registry for the Kinetick Harness |
| `@kinetick-labs/kh-skill-filesystem` | yes | Local filesystem skill provider for the Kinetick Harness |
| `@kinetick-labs/kh-skill-office` | yes | Bundled Word, PowerPoint, and Excel workflows and Office operation guidance |
| `@kinetick-labs/kh-tool-skill` | yes | Model-facing skill loading tool for the Kinetick Harness |
| `@kinetick-labs/kh-tool-workspace-dependencies` | yes | The load_workspace_dependencies tool: absolute paths into a bundled Python, Node.js, and pnpm payload |

## spill

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-spill-local` | yes | Local-filesystem implementation of the Kinetick Harness spill storage seam (private session-scoped files) |
| `@kinetick-labs/kh-spill-policy` | yes | Token-budgeted tool-result retention with recoverable text and image paths |

## ssh

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-fs-ssh` | no | Filesystem provider over the shared POSIX SSH helper |
| `@kinetick-labs/kh-sandbox-ssh` | no | Remote POSIX sandbox argv provider over the shared SSH helper |
| `@kinetick-labs/kh-ssh` | yes | Shared OpenSSH connection and versioned POSIX remote helper |
| `@kinetick-labs/kh-subprocess-ssh` | no | Subprocess and terminal provider over the shared POSIX SSH helper |

## storage

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-storage` | no | Storage hub (ctx.storage): named backend registry plus mounted data-form facilities for the Kinetick Harness |
| `@kinetick-labs/kh-storage-domain` | yes | Domain data form (ctx.storage.domain): schema-validated, event-emitting KV domains over storage backends for the Kinetick Harness |
| `@kinetick-labs/kh-storage-json` | yes | JSON file KV storage backend for the Kinetick Harness storage hub |
| `@kinetick-labs/kh-storage-sqlite` | yes | SQLite storage backend (kv facet) for the Kinetick Harness storage hub |

## subagent

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-subagent` | yes | Abstract subagent seam (ctx.subagents): named-provider registry for delegating to child agents |
| `@kinetick-labs/kh-subagent-acp` | yes | Out-of-process ACP subagent backend: drives a child agent in a spawned subprocess over the Agent Client Protocol |
| `@kinetick-labs/kh-subagent-claude-code` | yes | One-shot Claude Code subagent provider over the official Agent SDK |
| `@kinetick-labs/kh-subagent-codex` | yes | One-shot Codex subagent provider over the official app-server protocol |
| `@kinetick-labs/kh-subagent-fork-in-process` | yes | In-process fork subagent backend: runs a child agent seeded with a prefix of the parent's log |
| `@kinetick-labs/kh-subagent-kh-sdk` | yes | Out-of-process SDK subagent backend: drives a child Kinetick Harness runtime subprocess over stdio JSON-RPC through the TypeScript SDK client |
| `@kinetick-labs/kh-subagent-spawn-in-process` | yes | In-process spawn subagent backend: runs a fresh child agent on ctx.agents |
| `@kinetick-labs/kh-tool-subagent` | yes | Model-facing subagent delegation tool over the ctx.subagents seam |
| `@kinetick-labs/kh-tool-subagent-control` | yes | Shared messaging, interruption, and child discovery tools for subagents |

## subprocess

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-subprocess-local` | no | Local-subprocess implementation of the Kinetick Harness subprocess seam |

## team

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-agent-team` | yes | Shared task DAG and change waits for subagent trees |
| `@kinetick-labs/kh-tool-agent-team` | yes | Scoped model-facing Agent Teams tools over ctx.agentTeams |

## terminal

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-terminal` | no | Persistent PTY session seam for the Kinetick Harness — owner-scoped ids, backend registry, interactive sends, reads, signals, and awaited cleanup |
| `@kinetick-labs/kh-terminal-bash` | yes | Persistent shell PTY backend over the Kinetick Harness subprocess terminal primitive |

## test-support

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-llm-replay` | yes | Replay LLM plugin: short-circuits llm/stream with model chunks reconstructed from a recorded session JSONL (keyless snapshot tests) |

## todo

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-tool-todo` | yes | Model-facing todo_write tool over the Kinetick Harness event-sourced session log |

## typert

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-typert-loader` | yes | Loader integration for generated Typert package contributions |

## web

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-tool-web` | yes | Model-facing web tools (web_search, web_fetch) over the Kinetick Harness web capability seam (ctx.web) |
| `@kinetick-labs/kh-web` | yes | Abstract web access capability seam (ctx.web) for the Kinetick Harness — search/fetch provider registry, registration-order-independent selection, request/result vocabulary, and the WebError taxonomy |
| `@kinetick-labs/kh-web-deepseek-api` | yes | Kinetick Search and Fetch API providers for the Kinetick Harness web capability seam (ctx.web) |
| `@kinetick-labs/kh-web-fetch-http` | yes | Anonymous HTTP(S) fetch provider for the Kinetick Harness web capability seam (ctx.web) |
| `@kinetick-labs/kh-web-rustxng` | yes | RustXNG metasearch provider for the Kinetick Harness web capability seam (ctx.web) |
| `@kinetick-labs/kh-web-search-deepseek` | yes | Kinetick-backed search provider (native web_search via the Anthropic-compatible API) for the Kinetick Harness web capability seam (ctx.web) |

## workspace

| Package | Config | Description |
|---|---|---|
| `@kinetick-labs/kh-workspace` | yes | Workspace entity registry (ctx.workspaceRegistry): durable workspace records, their saved environments, and session membership by id over the domain data form for the Kinetick Harness |
