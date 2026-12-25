---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.0.1-rc.3."
kind: persistence-release
---

# Persistence release: kh-v0.0.1-rc.3

## Summary

The four compact/* event keys become compaction/*; user-message source kind workspace-instructions becomes agent-instructions, and hook dialect claude becomes claude-code. These literal and event-key changes occur while the writer format remains 0.

## Table of Contents

- [Release evidence](#evidence)
- [Declaration](#declaration)
- [Structural changes](#changes)
- [Verification](#verification)
- [Dev Note](#dev-note)

-----

<a id="evidence"></a>
## Release evidence

This approximate backfill supports reading and format validation; it is not a contemporaneous compatibility acknowledgement. See the [archive reference](README.md) for extraction and coverage limits.

| Item | Recorded value |
|---|---|
| Source tag | `kh-v0.0.1-rc.3` |
| Source date | 2026-08-12T20:18:26.000Z |
| Release record | Tag only; no release object. |
| Previous release | [kh-v0.0.1-rc.2](kh-v0.0.1-rc.2.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->47 roots / 374 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.0.1-rc.3.schema.json](kh-v0.0.1-rc.3.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.0.1-rc.3
previous: kh-v0.0.1-rc.2
sessionFormatVersion: 0
changes:
  - root: event:agent/inbox/spliced
    before: 7b640b263e29db2fbb4da69af7e1f8d578a2bc841f0d54529a0304cc58ffb1e1
    after: 5e4f940c9adac76216cec87e98f1e4e24531f88ed6ce2e8e4817601295597725
  - root: event:compact/end
    before: 8dd205a6dfa19a9b76443342a69b73f715db4576f0c4e64030c977b8dcbb4120
    after: null
  - root: event:compact/prune
    before: c84005b17ab8fa324283f0159cf190169857501088a73bb63ab0484e944f0af6
    after: null
  - root: event:compact/start
    before: f1c010c8443c87268afc637a18fecaa302145852e0746281f0271dbd2747232b
    after: null
  - root: event:compact/summary
    before: 6f10f2b700054d9564941c794815f75759859a339320980e4e758895f1f35ade
    after: null
  - root: event:compaction/end
    before: null
    after: 6df5c7107bf2e056724289d38c17f975b16ce64c7a4a9e105a21ee4e2058c605
  - root: event:compaction/prune
    before: null
    after: 4ce634b84b50b9646f40084e7c04f161e7c8ca9bec99301a28eddc1d915e44d1
  - root: event:compaction/start
    before: null
    after: e6516dbfaaeb1dbb48c0e0ec8f2d3c446496b73c2ab8c50e9783b5b5395bfd45
  - root: event:compaction/summary
    before: null
    after: 32600694da6d6f29ba4ad3cf4fb7d0f06a2d6e38cf762cc71d6f0d9d3d740b99
  - root: event:hook/invoked
    before: 315e86254c7be5d477af8257627c26628df9b232d3851f0036bbe4d53f3c1ca8
    after: 9e36096adc4f5748e5e0097fd9a7dfb2de5135cd22e941f6e7c28813c523d067
  - root: event:session/title-llm-request
    before: f6c57249b76d7a70efa89bc71b389b4388f6641103b20e55b3a2d421c3b4d181
    after: 5fb8d0f98f5ee967f51bf57ddf442c193fc5663598a18872daf236b262e1efb3
  - root: event:user/message
    before: 7cddd5d862b8da8fef93a6f78a96436146721fb9973c73b99049b32c9327775e
    after: 8a2cbcaa642d0139524836f785b954be9790315ab6dfde389b284cdc8bd81475
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 12 changed roots and 12 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `event:agent/inbox/spliced.data.inserted[].source.kind` | `type-changed` | `review-required` |
| `event:compact/end` | `root-removed` | `review-required` |
| `event:compact/prune` | `root-removed` | `review-required` |
| `event:compact/start` | `root-removed` | `review-required` |
| `event:compact/summary` | `root-removed` | `review-required` |
| `event:compaction/end` | `root-added` | `not-required` |
| `event:compaction/prune` | `root-added` | `not-required` |
| `event:compaction/start` | `root-added` | `not-required` |
| `event:compaction/summary` | `root-added` | `not-required` |
| `event:hook/invoked.data.dialect` | `type-changed` | `review-required` |
| `event:session/title-llm-request.data.messages[].source.kind` | `type-changed` | `review-required` |
| `event:user/message.data.source.kind` | `type-changed` | `review-required` |

<!-- persistence-release-changes:end -->

<a id="verification"></a>
## Verification

Extraction passed canonical-graph, root-digest, and reachable-type-digest validation, permitting the original optional `surfaceOp` only for historical surface events. The in-tree check reconstructs each tag from its predecessor and verifies before/after values, snapshot coverage, and bilingual machine declarations.

```sh
pnpm run verify-persistence-releases
```

<a id="dev-note"></a>
## Dev Note

None.
