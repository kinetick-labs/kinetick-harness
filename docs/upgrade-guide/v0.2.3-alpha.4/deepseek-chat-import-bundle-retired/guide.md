---
kind: upgrade-guide
description: "The Kinetick chat import optional bundle is removed; the Web composition mounts its row, and the import opens from Settings → General instead of the button beside New session."
---

# Kinetick chat import bundle removed

English | [中文](guide.zh.md)

## Change

In 0.2.3-alpha.4, switching on Kinetick chat import in the Plugins page appended `@kinetick-labs/kh-deepseek-chat-import` to `kh.profile.bundles` in `$KH_HOME/profiles/<name>/package.json`. That bundle inserted the `deepseek-chat-import` row, which added an upload button beside New session; profiles without it offered no import.

The next release removes the bundle role of the package. `@kinetick-labs/kh-web-app` mounts the row with the same id in every Web and Desktop profile, so the import is available by default. Its entry is the "Import Kinetick chats" row under Data management in Settings → General; the button beside New session is gone. The package no longer exports `./cordis.patch.yml`, and the Plugins page no longer lists it.

Loading a profile removes `@kinetick-labs/kh-deepseek-chat-import` from its `kh.profile.bundles` and rewrites `package.json`; other manifest fields are kept. Imported Sessions, the package name, the row id, the upload route, and the row's existing `config` fields are unchanged, so an existing `config` override on `deepseek-chat-import` in `cordis.patch.yml` or a `--patch` overlay stays effective.

The import stages an archive in a file on the Host instead of holding it in memory, and accepts archives up to 5 GiB by default instead of 512 MiB. The row gains the `stagingDirectory` field, which `@kinetick-labs/kh-web-app` sets to `$KH_HOME/cache/deepseek-chat-import`; the directory needs free space for one archive. A patch or overlay that sets `config` on the row replaces the whole config, so an existing override stages archives in `kh-deepseek-chat-import` under the system temporary directory until it restates `stagingDirectory`. In the package's exported types, `DeepseekChatImportRequest.archive` (bytes) is now `archiveFd` (a file descriptor), and `UploadRouteHandler.import` receives that descriptor.

## Migration

1. Start `kh` once with each affected profile to remove the retired bundle selection automatically. A profile directory that another tool writes must drop the entry from `kh.profile.bundles` itself.
2. To keep the import off, add `- {id: deepseek-chat-import, disabled: true}` to the profile's `cordis.patch.yml`.
3. A composition that does not include `@kinetick-labs/kh-web-app` and relied on the bundle must insert the row itself: `- insert: [{id: deepseek-chat-import, name: '@kinetick-labs/kh-deepseek-chat-import'}]`. A composition that reads `@kinetick-labs/kh-deepseek-chat-import/cordis.patch.yml` must stop reading it.
4. To keep staged archives under `$KH_HOME`, add `stagingDirectory: !!js khHomePath('cache', 'deepseek-chat-import')` to an existing `config` override on `deepseek-chat-import`.
5. Confirm: `kh.profile.bundles` no longer lists the package, the Plugins page shows no failed Kinetick chat import entry, and Settings → General shows the "Import Kinetick chats" row for the owner.
