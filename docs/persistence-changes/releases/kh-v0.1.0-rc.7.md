---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.0-rc.7."
kind: persistence-release
---

# Persistence release: kh-v0.1.0-rc.7

## Summary

assistant/chunk replayState changes from unknown to an object with required response and optional blocks. The writer format remains 0.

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
| Source tag | `kh-v0.1.0-rc.7` |
| Source date | 2026-08-17T11:03:17.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.0-rc.6](kh-v0.1.0-rc.6.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->47 roots / 376 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.0-rc.7.schema.json](kh-v0.1.0-rc.7.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.0-rc.7
previous: kh-v0.1.0-rc.6
sessionFormatVersion: 0
changes:
  - root: event:assistant/chunk
    before: d00015bc1c357718a601a17809c78622edf0f1a737f803bd265704c944b195ff
    after: bdc36f0c10b7007478163a8cbd9a8557c0d439fbbf8da446360146ad60b86f23
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 1 changed root and 1 structural difference. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `event:assistant/chunk.data.chunk.replayState` | `type-changed` | `review-required` |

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
