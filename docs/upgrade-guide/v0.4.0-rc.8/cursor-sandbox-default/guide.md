---
kind: upgrade-guide
description: "The Cursor plugin no longer enables the local SDK sandbox unless sandbox is set to true."
---

# Cursor local sandbox defaults to off

## Change

`@kinetick-labs/kh-cursor-plugin` previously requested Cursor SDK local sandboxing by default. The shipped plugin config and the `sandbox` setting now default to `false`. A profile that already sets `sandbox: true` still requests the sandbox. If that environment cannot run Cursor sandboxing, the turn retries without it.

## Migration

1. To keep Cursor sandboxing, set `sandbox: true` in the `kh-cursor-plugin` config, or enable **Enable the local Cursor sandbox** in Plugins → kh-cursor-plugin → Configure.
2. Confirm a local Cursor turn completes on a machine where Cursor sandboxing is unavailable.
