---
kind: upgrade-guide
description: "`@kinetick-labs/kh-session` is no longer a plugin: compositions mount `@kinetick-labs/kh-session-store`, which also exports the `Session` and `SessionStore` classes and the other names that moved with them."
---

# Mount `@kinetick-labs/kh-session-store` to provide `ctx.sessions`

English | [中文](guide.zh.md)

## Change

`@kinetick-labs/kh-session` was both the plugin that provides `ctx.sessions` and the library that other packages import. It is now two packages:

- `@kinetick-labs/kh-session` is a library with two entries, the root and `/types`. It keeps every export that the table below does not move, and it declares `Session` and `SessionStore` as interfaces. It has no default export and no `apply` function.
- `@kinetick-labs/kh-session-store` is the plugin that provides `ctx.sessions`. It default-exports the `SessionStore` service class and exports the `Session` class and the other names that the table below moves to it.

A composition row that names `@kinetick-labs/kh-session` does not start: the Loader logs `invalid plugin, expect function or object with an "apply" method, received object`, and plugins that inject `sessions` do not start. The shipped bundles name the new package in the row with id `session`, so a profile needs a change only when its own `cordis.yml`, patch, or overlay names the old package.

The type checker rejects imports of the moved names and value uses of `Session` and `SessionStore` from `@kinetick-labs/kh-session`. At load, a value import of a moved name fails with `does not provide an export named`, and an import from the removed `/surface`, `/fork`, or `/locale/*.json` entries fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

Persisted Session data does not change.

## Migration

1. In each `cordis.yml`, patch, or overlay that names `@kinetick-labs/kh-session`, name the new package in that row and keep the row's id:

   ```yaml
   - id: session
     name: '@kinetick-labs/kh-session-store'
   ```

2. Move the imports in this table. Every other import from `@kinetick-labs/kh-session` and `@kinetick-labs/kh-session/types` stays.

   | Old import | New import |
   |---|---|
   | From `@kinetick-labs/kh-session`: the default import; `Session` or `SessionStore` used as a value; `SessionPreparation`, `SessionPreparationOptions`, `appendPluginRecord`, `pluginRecordOf`, `foldSurface`, `canonicalHeader`, `headerEquals`, `foldRequestHeader`, `validateSessionLog` | `@kinetick-labs/kh-session-store` |
   | `foldSurface` from `@kinetick-labs/kh-session/surface` | `@kinetick-labs/kh-session-store` |
   | `SurfaceManager` from `@kinetick-labs/kh-session/surface` | No export; read `session.surface`, typed `SessionSurface` |
   | Other names from `@kinetick-labs/kh-session/surface` | `@kinetick-labs/kh-session/types` or `@kinetick-labs/kh-session` |
   | `buildForkSeed` from `@kinetick-labs/kh-session/fork` | `@kinetick-labs/kh-session` |
   | `@kinetick-labs/kh-session/locale/*.json` | `@kinetick-labs/kh-session-store/locale/*.json` |

3. Import the class from `@kinetick-labs/kh-session-store` where code uses it as a value: `Session.fromData`, `instanceof`, and `ctx.plugin(SessionStore)`. Keep type annotations on the interfaces from `@kinetick-labs/kh-session`, which `ctx.sessions` and its methods return. `Session.fromData` returns the class, which has private members, so a value typed by the interface is not assignable to a parameter typed by the class. A file that needs both names imports one under another local name.
4. Declare `@kinetick-labs/kh-session-store` in each `package.json` whose code imports it or whose composition names it, in the section that declares `@kinetick-labs/kh-session`.
5. Run the type checker and start the composition: neither reports a missing export or an `invalid plugin` error, and plugins that inject `sessions` start.
