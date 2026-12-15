---
kind: upgrade-guide
description: "@kinetick-labs/kh-working-directory no longer adds the Current working directory line to model requests or checks the directory before each request; the new @kinetick-labs/kh-working-directory-context plugin does."
---

# `Current working directory` moves to `@kinetick-labs/kh-working-directory-context`

English | [中文](guide.zh.md)

## Change

`@kinetick-labs/kh-working-directory` used to register the required runtime-context line `Current working directory: "<path>".` and to validate the Session's directory before every prompt assembly, restoring the original project when the directory had disappeared. It now only records the directory, folds it into Session projections, and queues a notice when the directory changes; its `inject` no longer includes `systemPrompt`. The line and the check before each request belong to the new [`@kinetick-labs/kh-working-directory-context`](../../../../packages/context/working-directory-context/README.md) plugin, which the `kh-base` and `kh-sdk-minimal` bundles mount.

You are affected when your `cordis.yml`, profile, patch, or SDK host mounts `@kinetick-labs/kh-working-directory` without either bundle. Model requests from that composition carry no working-directory line, and nothing validates the directory before a request is assembled: a vanished directory is replaced by the original project only when a tool or another plugin next calls `ensure`. Compositions built on `kh-base` or `kh-sdk-minimal` need no change.

## Migration

1. Add the plugin after the working-directory row:

   ```yaml
   - name: '@kinetick-labs/kh-working-directory'
   - name: '@kinetick-labs/kh-working-directory-context'
   ```

   An SDK host that composes plugins in code mounts `@kinetick-labs/kh-working-directory-context` the same way, after `@kinetick-labs/kh-working-directory` and `@kinetick-labs/kh-system-prompt`.
2. Install the package where your composition resolves plugins, such as `npm install @kinetick-labs/kh-working-directory-context`.
3. Start a Session and send one message. Confirm that the request's runtime context contains `Current working directory:` followed by the Session's directory.
