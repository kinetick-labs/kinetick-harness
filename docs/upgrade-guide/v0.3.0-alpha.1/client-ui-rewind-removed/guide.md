---
kind: upgrade-guide
description: "The experimental `@kinetick-labs/kh-client-ui-rewind` bundle, its `ctx.rewind` service and `rewind` Remote, and its sent-message retract control are removed."
---

# `@kinetick-labs/kh-client-ui-rewind` removed

English | [中文](guide.zh.md)

## Change

In 0.3.0-alpha.1, `@kinetick-labs/kh-client-ui-rewind` shipped as an opt-in experimental bundle installed with `kh plugin --profile <name> add @kinetick-labs/kh-client-ui-rewind`. Its `cordis.patch.yml` inserted `{id: rewind, name: '@kinetick-labs/kh-client-ui-rewind'}`, providing `ctx.rewind` and the `rewind.rewind` Remote on the Host and adding **Retract and redo from here** under sent messages in Web.

The next release removes `@kinetick-labs/kh-client-ui-rewind`, all of its entry points (`.`, `./client`, `./remote`, `./typert`, `./types`, `./cordis.patch.yml`, and `./locale/*.json`), `ctx.rewind`, and the `rewind` Remote. Profiles that still select `@kinetick-labs/kh-client-ui-rewind` in `kh.profile.bundles` or insert an `id: rewind` row naming `@kinetick-labs/kh-client-ui-rewind` in `cordis.patch.yml` or a `--patch` overlay cannot load that bundle or row after upgrading: an installed `0.3.0-alpha.1` registry copy fails the runtime peer-version check with no newer version published, and a development `link:` dependency points to a deleted workspace directory.

Existing Sessions created with `origin: 'rewind'` and their archived sources remain readable and listed as ordinary Sessions ([persistence record](../../../persistence-changes/2026-12-03-session-origin-rewind.md)). Deployments that never installed or referenced `@kinetick-labs/kh-client-ui-rewind` are unaffected.

## Migration

1. For each profile that installed the bundle, stop any non-HMR `kh` process using that profile and run `kh plugin --profile <name> remove @kinetick-labs/kh-client-ui-rewind`. For a profile directory managed by another tool, remove `@kinetick-labs/kh-client-ui-rewind` from `kh.profile.bundles` and `dependencies` in `$KH_HOME/profiles/<name>/package.json` and reinstall its dependencies.
2. Remove any `id: rewind` or `name: '@kinetick-labs/kh-client-ui-rewind'` entries from `$KH_HOME/profiles/<name>/cordis.patch.yml`, `$KH_HOME/cordis.patch.yml`, and `--patch` overlays, and remove any `@kinetick-labs/kh-client-ui-rewind@...` key from `$KH_HOME/profiles/<name>/compatibility.json`.
3. Remove imports of `@kinetick-labs/kh-client-ui-rewind` (and its subpaths) and references to `ctx.rewind` or the `rewind` Remote from external plugins.
4. Run `kh --profile <name> --dump-config` and confirm that neither `@kinetick-labs/kh-client-ui-rewind` nor an `id: rewind` row appears in the resolved tree, the Plugins page shows no failed `@kinetick-labs/kh-client-ui-rewind` bundle, and existing `origin: 'rewind'` Sessions still open from the sidebar.
