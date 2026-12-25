---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.0-rc.8."
kind: persistence-release
---

# Persistence release: kh-v0.1.0-rc.8

## Summary

Four team/* events and the team-message user-message source variant are added; assistant/message gains optional interrupted. The writer format remains 0.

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
| Source tag | `kh-v0.1.0-rc.8` |
| Source date | 2026-08-19T15:11:50.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.0-rc.7](kh-v0.1.0-rc.7.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->51 roots / 403 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.0-rc.8.schema.json](kh-v0.1.0-rc.8.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.0-rc.8
previous: kh-v0.1.0-rc.7
sessionFormatVersion: 0
changes:
  - root: event:agent/inbox/spliced
    before: 5e4f940c9adac76216cec87e98f1e4e24531f88ed6ce2e8e4817601295597725
    after: 42aa528bb60321352035e9092d5dcef3476850801b980fbea9406a3b3b18be29
  - root: event:assistant/message
    before: 322721bc3858339928e3278e13d08e53f19ab015cbb4e25b218a2b94fbbcfd11
    after: 7e75731597103e81ed79227bc9ca43409fced72ffdf73ddd0681a0ae66148ca0
  - root: event:session/title-llm-request
    before: 5fb8d0f98f5ee967f51bf57ddf442c193fc5663598a18872daf236b262e1efb3
    after: 9c7b8590ed23986c3cb70f696fca13fd9969641fe1485cb938d12b574ba183b7
  - root: event:team/member
    before: null
    after: 536e3da0e708d04fb1991cbf3a713438283bd2db986ccd1ad54d0b243c516940
  - root: event:team/message/delivered
    before: null
    after: 73839f454cbe698229ec3ebdc78cbe32b8b88c14eb999f0758c272f7c5dbcf60
  - root: event:team/message/queued
    before: null
    after: 2669a21a27949bd2270f902b6b4ee5b1ea78cd1562d1481aee22eaede2c5e215
  - root: event:team/task
    before: null
    after: 60b0d8e80b253993397ac27515b2fe5f25c17d246bcae24a90a364be8ee4b0b7
  - root: event:user/message
    before: 8a2cbcaa642d0139524836f785b954be9790315ab6dfde389b284cdc8bd81475
    after: e358f77b2b77829b36ee459942b1f1ba4cb2b81bbf0ffdfdf046d44a43fa5be6
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 8 changed roots and 8 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `event:agent/inbox/spliced.data.inserted[].source` | `union-variants-changed` | `review-required` |
| `event:assistant/message.data.interrupted` | `optional-property-added` | `not-required` |
| `event:session/title-llm-request.data.messages[].source` | `union-variants-changed` | `review-required` |
| `event:team/member` | `root-added` | `not-required` |
| `event:team/message/delivered` | `root-added` | `not-required` |
| `event:team/message/queued` | `root-added` | `not-required` |
| `event:team/task` | `root-added` | `not-required` |
| `event:user/message.data.source` | `union-variants-changed` | `review-required` |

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
