---
kind: upgrade-guide
description: "The `agent-instructions` row no longer accepts `khHome`; instruction loading always resolves the harness home from `$KH_HOME` or `~/.kh`."
---

# Instruction loading resolves one harness home

English | [中文](guide.zh.md)

## Change

`@kinetick-labs/kh-agent-instructions` removed its `khHome` config field. The plugin resolves the harness home through `resolveKhHome()` from `@kinetick-labs/kh-home-paths`, like every other harness consumer: the home is `$KH_HOME` when it is set and non-blank, otherwise `~/.kh`, with tilde expansion.

A `cordis.yml`, profile patch, or `--patch` overlay that still sets `khHome` on the `agent-instructions` row has no effect: the row keeps the stray key and the plugin ignores it, so instruction loading follows the process home. Other providers, such as `kh-skill-filesystem` and `kh-shell-env`, keep their own home fields; this removal covers the instruction loader only.

## Migration

1. Delete `khHome` from the `agent-instructions` row in `cordis.yml`, `$KH_HOME/cordis.patch.yml`, `$KH_HOME/profiles/<profile>/cordis.patch.yml`, and any `--patch` overlay.
2. Where the override pointed at a non-default home, export `KH_HOME` for the process instead, so every harness consumer reads that home.
3. Confirm with `kh --profile <profile> --dump-config` that the `agent-instructions` row lists only its remaining fields, and that a new session's first request shows `Instructions from: $KH_HOME/AGENTS.md` (or `~/.kh/AGENTS.md`) when that file exists.
