---
description: "Cursor model provider and independent Cursor agent tools for users and maintainers running Cursor inside Kinetick Harness."
kind: "package-bundle"
---

# @kinetick-labs/kh-cursor-plugin

## Summary

`@kinetick-labs/kh-cursor-plugin` registers Cursor as a Harness model provider. Harness owns tool calling, session context, and compaction. The model menu offers a Cursor model's reasoning level, context size, and fast mode when the Cursor model list publishes them. The plugin also keeps tools that create independent Cursor agents.

## Table of Contents

- [Use this package](#use-this-package)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Kinetick Harness plugin that makes Cursor a Harness model. Harness owns the agent loop: tool calling, session context, and compaction. Cursor supplies the model through the official Cursor SDK.

The plugin also keeps tools for creating independent Cursor agents. Those agents run Cursor's own loop. Use them when you want a separate local or cloud worker, not the current Harness session.

### What it adds

### Harness model provider

The plugin registers the `cursor` provider route. Select a Cursor model in Harness and the session talks to Cursor on every step:

- Harness tools are exposed to Cursor as custom tools. Cursor built-in file, shell, and edit tools stay off.
- When Cursor asks for a tool, the plugin returns that call to Harness. Harness runs the tool and sends the result back.
- One local Cursor agent stays attached to each Harness session. Later turns send only the new messages.
- Each Harness session, including subagent and side sessions, gets its own Cursor agent and working directory.
- Sessions can run alone or in parallel. Turns that share a session are serialized so they do not share a live run.
- Compaction, edits, or any other history rewrite rebuild the Cursor agent from the compacted transcript, so Cursor does not keep the old context.
- Title, compaction, and other auxiliary calls use a separate short-lived agent and do not disturb the session.

This provider path uses the local Cursor SDK. Custom tools are a local SDK feature, so the Harness-native loop stays on the machine that runs Harness.

When the Cursor model list publishes them, the model menu offers that model's reasoning level, context size, and fast mode. Context is a row that shows the current size and opens the published sizes. Fast is a switch below that Context row. The chosen reasoning level is the session effort. Context size and fast mode are saved for the session and sent with the next Cursor turn. Compaction uses the saved context size.

### Independent agent tools

| Tool | Purpose |
| --- | --- |
| `cursor_create_agent` | Create a local or cloud Cursor agent and optionally send the first prompt |
| `cursor_send` | Send a follow-up prompt |
| `cursor_get_agent` | Read one agent's metadata |
| `cursor_list_agents` | List local or cloud agents |
| `cursor_cancel_run` | Cancel a run |
| `cursor_list_models` | List models available to the API key |
| `cursor_session_mcp` | Turn MCP on or off for the current session only, or restore the plugin default |

Local agents keep files on disk and run the Cursor agent loop in the Harness process. Cloud agents run in a Cursor VM. When MCP is on for the plugin or for the current session, cloud create/send/list calls go through MCP instead of calling the SDK cloud runtime directly.

Independent agents can be created and run alone or in parallel. Follow-up sends to the same agent are queued so one agent never has two live runs. The bundled HTTP MCP server keeps a separate MCP session per client, so several Harness processes can share one server.

## Requirements

- Node.js 22.19 or newer
- Kinetick Harness 0.4.0-rc.4 or newer
- A Cursor user or service-account API key

## Install

From a checkout of this package:

```bash
kh plugin --profile web add ./
```

Or, after the package is published:

```bash
kh plugin --profile web add @kinetick-labs/kh-cursor-plugin
```

Save the API key from the UI or the CLI. The key is stored in the Harness credentials file and is never written into plugin config.

In the web UI:

- **Settings → Models → Cursor**: paste or replace the API key on the provider card. The same card picks the default model from the Cursor model list and sets whether independent agents use MCP by default. The list reloads when the window regains focus, so a key saved after the card opened can replace the Composer fallback list.
- **Plugins → kh-cursor-plugin → Configure**: the same key, model, MCP default, sandbox, and cloud repository fields.
- Session header **MCP** control: switch MCP on, off, or back to the plugin default for that session only. The control is shown only while the session's selected model is a Cursor model.

From the CLI:

```bash
printf '%s' "$CURSOR_API_KEY" | kh-cursor-plugin key set
kh-cursor-plugin key status
kh-cursor-plugin config set model composer-2.5
kh-cursor-plugin mcp on
kh-cursor-plugin mcp off --session <session-id>
```

`kh-cursor-plugin key set` reads the key from stdin so it does not appear in shell history or process lists. `key status` reports whether a key is configured and never prints the secret.

You can still export `CURSOR_API_KEY` before starting Harness. A key saved in Settings or with the CLI takes precedence.

Then choose the Cursor provider and a model such as `composer-2.5`. Ask the Harness agent to use its own tools; those calls stay inside Harness.

To start a separate Cursor worker instead, ask: `Use cursor_create_agent to summarize this repository.`

## Local SDK agents

This is the default for the independent agent tools. The plugin calls `Agent.create({ local: { cwd } })` and keeps the handle for follow-up `cursor_send` calls.

```yaml
- id: kh-cursor-plugin
  name: kh-cursor-plugin
  config:
    runtime: local
    useMcp: false
    provider: true
    providerId: cursor
    model: composer-2.5
    contextWindow: 200000
    sandbox: false
```

`cwd` defaults to the Harness process working directory. A tool call may pass another `cwd` only when it stays inside that workspace, unless `allowCwdOutsideWorkspace` is true.

## Cloud agents through MCP

Turn MCP on in the UI, with `kh-cursor-plugin mcp on`, or with `useMcp: true` (or `runtime: mcp`) to make cloud the default create path for the independent agent tools. The plugin then talks to an MCP server that creates Cursor cloud agents.

That default can be changed for one session without changing the others:

```text
/cursor-mcp on
/cursor-mcp off
/cursor-mcp default
```

The session header control and `cursor_session_mcp` do the same thing.

With no `mcpUrl` or `mcpCommand`, the plugin starts the bundled MCP server over stdio:

```yaml
- id: kh-cursor-plugin
  name: kh-cursor-plugin
  config:
    runtime: mcp
    useMcp: true
    provider: true
    providerId: cursor
    mcpTransport: stdio
    mcpRuntime: cloud
    cloudRepository: https://github.com/your-org/your-repo
    cloudStartingRef: main
    autoCreatePr: false
```

The bundled server is also a standalone process:

```bash
export CURSOR_API_KEY=your-key
export CURSOR_MCP_RUNTIME=cloud
export CURSOR_MCP_REPOSITORY=https://github.com/your-org/your-repo
node lib/mcp-server.js
```

To host that server in the cloud, start it with Streamable HTTP and point the plugin at the URL:

```bash
CURSOR_MCP_TRANSPORT=http CURSOR_MCP_HOST=0.0.0.0 CURSOR_MCP_PORT=8787 node lib/mcp-server.js
```

```yaml
- id: kh-cursor-plugin
  name: kh-cursor-plugin
  config:
    useMcp: true
    mcpTransport: streamable-http
    mcpUrl: https://kh-cursor-plugin.example.com/mcp
    mcpHeaders:
      Authorization: Bearer ${CURSOR_MCP_TOKEN}
```

A remote MCP server can be this package's HTTP server or another Cursor Cloud Agents MCP that exposes `cursor_create_agent` / `create_agent` and the matching follow-up tools.

A single tool call can still override the default: `runtime: local` uses the Cursor SDK on the Harness machine, and `runtime: cloud` uses MCP when `useMcp` is on.

## Configuration

A later `cordis.patch.yml` layer replaces the whole `config` object, so restate every field you still need.

| Field | Default | Meaning |
| --- | --- | --- |
| `provider` | `true` | Register Cursor as a Harness LLM provider. |
| `providerId` | `cursor` | Provider route name shown in model selection. |
| `runtime` | `local` | `local` uses the Cursor SDK. `mcp` uses the MCP cloud path. |
| `useMcp` | `false` | Same switch as `runtime: mcp`. |
| `apiKeyEnv` | `CURSOR_API_KEY` | Environment or credentials name for the Cursor API key. |
| `model` | `composer-2.5` | Default Cursor model id. |
| `contextWindow` | `200000` | Context capacity in tokens advertised when the selected Cursor model does not publish a context size. Compaction uses the context size chosen in the model menu when the model publishes one. The default matches Composer 2.5. |
| `modelsMaxAgeMs` | `600000` | How often the Cursor model list is fetched again, in milliseconds. A changed list reloads the model picker. Zero disables the automatic refresh. |
| `cwd` | process cwd | Workspace root for local agents. |
| `sandbox` | `false` | Request the Cursor SDK local sandbox. A turn retries without it when this environment does not support Cursor sandboxing. |
| `waitForResult` | `true` | Wait for a run to finish before returning. |
| `timeoutMs` | `600000` | Tool timeout budget. |
| `cloudRepository` | empty | Default HTTPS repo for cloud agents. |
| `cloudStartingRef` | `main` | Default branch or commit for cloud agents. |
| `autoCreatePr` | `false` | Ask cloud agents to open a pull request. |
| `mcpTransport` | `stdio` | `stdio` or `streamable-http`. |
| `mcpCommand` / `mcpArgs` | bundled server | Custom stdio MCP command. |
| `mcpUrl` / `mcpHeaders` | empty | Remote MCP endpoint and headers. |
| `mcpRuntime` | `cloud` | Runtime the bundled MCP server uses. |

The API key is read from the Harness credentials store, then the environment. It is never written into tool results or plugin config. Volatile fields such as `useMcp`, `model`, and `apiKeyEnv` can be edited from the Harness settings UI while the plugin is running.

## Develop

```bash
npm install
npm test
```

`npm test` builds the TypeScript sources and runs the unit tests with a fake Cursor SDK. Live agent calls need a real `CURSOR_API_KEY`.

## Model Experience

### Cursor provider request

#### What the model sees

Cursor receives the Harness transcript, the Harness tool schemas, and the selected model parameters. The reasoning level comes from the session effort when the model publishes an effort, reasoning, or reasoning_effort parameter. Context size and fast mode come from the saved session choice when the model publishes those parameters. Cursor built-in file, shell, and edit tools stay off.

#### Token effect

The selected context size is the capacity compaction uses. A model that publishes no context size uses the configured `contextWindow`.

#### KV Cache effect

Changing the model, reasoning level, context size, or fast mode rebuilds the Cursor agent for that session. Later turns on an unchanged selection continue the same Cursor agent.

## Known Limitations and Deferred Work

- **The Harness provider path uses the local Cursor SDK** — custom tools are a local SDK feature, so a Cursor model turn stays on the machine that runs Harness.
- **A model that publishes no reasoning parameter has no Effort menu** — the request then uses the model's default variant.
- **Context size and fast mode are saved by the plugin** — they are not part of the Harness session model selection record.

### Dev Note

The Cursor SDK model list is the source of parameter ids and values. The plugin maps `effort` and `reasoning` onto the Harness effort menu, and maps `context` and `fast` onto the model-menu rows.
