---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.5-alpha.1."
kind: persistence-release
---

# Persistence release: kh-v0.1.5-alpha.1

## Summary

The writer format advances from 2 to 3: system/message is added and EpochHeader removes system. Surface replacement fields change from start/end to startSeq/endSeq, and tool/code-dispatch event keys become tool/ptc-dispatch keys.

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
| Source tag | `kh-v0.1.5-alpha.1` |
| Source date | 2026-09-08T15:25:45.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.3-alpha.2](kh-v0.1.3-alpha.2.md) |
| Session writer version | 3 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->57 roots / 443 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.5-alpha.1.schema.json](kh-v0.1.5-alpha.1.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 3`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.5-alpha.1
previous: kh-v0.1.3-alpha.2
sessionFormatVersion: 3
changes:
  - root: SessionEventEnvelope
    before: 3343803c048176270bda5aa3cc608d0eb71194a00959b3d065766f6e06001dea
    after: 13dcd1157f87e518a360a42c884dbc2f4db61907f05b0e533336b8a96a193431
  - root: SessionHeader
    before: 9caf255e269339e0d5039de845c72712ed22cecfa87ba87e14a6dd59235c7aea
    after: 6ec100a1008e5ff2a848cd664ab1e9654414721fa439a86a336ebf6fa910321c
  - root: event:assistant/message
    before: 1363a58b4c681eb6cd58742dbe54256f23c03585c2aad6c18ea2d39c9a71547e
    after: 4a2034a44484813b52fa5aec302301510d1591346ccb89db01810a9011b6aba0
  - root: event:request/context
    before: a358347fa21f2f6d436875ed70b09e7cd77c4f97d2ec980eaa83bcb5017d2d79
    after: ebbfdde9c3f091802eaceefb891a6c754a374f763c1bf1d76b7fa2ccb2823c5f
  - root: event:request/header
    before: 68f046fea499321b92cc1e87a0c214484555b8aca442a3222a331105ab8cc654
    after: a75e5a20fb60d236c6f5d3705b798e6ef61cda90ee1d0ce07532d78ae6a2d637
  - root: event:system/message
    before: null
    after: e20aaa965291bf8d7efc9bf8259a6307d6397bf9b0ba58e737dc49cf3ba4a507
  - root: event:tool/code-dispatch
    before: 621127a350c43e53e55d568f2423f10e34ec95804692331695c7f74755150220
    after: null
  - root: event:tool/code-dispatch-start
    before: 83fa09f28c32e84fac5ffb21eddba373ec90fd98c44ee134503e9a927558d57a
    after: null
  - root: event:tool/ptc-dispatch
    before: null
    after: 14a28c6ffe700dfeb9f3bbbe3f56e81509df585541d4f10e7d4bb1e21eb2f385
  - root: event:tool/ptc-dispatch-start
    before: null
    after: 1d5e87160cf074ecdf2049e42861a97796a25aaa868288c6d3a6f7a5b7f36f73
  - root: event:tool/result
    before: 8a19e85f6352f0f869a66aedcbf725c38521e0fc70093046cbf8029898d57745
    after: 8d5db77abebca04098b1e2c4d0d584db8086edee1b9982fb824b1596a216ccbb
  - root: event:user/message
    before: 4609ed9cb2983c4fa266c6b912fb0e9eecf283ac8f2e875e775027f353a799d9
    after: 47f4b4e7bec71dec4fc931a00952f0ce681c90f79d572e625d4d774da9121656
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 12 changed roots and 25 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `SessionEventEnvelope` | `union-variants-changed` | `review-required` |
| `SessionHeader.version` | `type-changed` | `review-required` |
| `event:assistant/message.sourceEventSeqs` | `property-removed` | `review-required` |
| `event:assistant/message.surfaceOp` | `property-made-required` | `review-required` |
| `event:assistant/message.surfaceOp.end` | `property-removed` | `review-required` |
| `event:assistant/message.surfaceOp.start` | `property-removed` | `review-required` |
| `event:assistant/message.surfaceOp.endSeq` | `required-property-added` | `review-required` |
| `event:assistant/message.surfaceOp.startSeq` | `required-property-added` | `review-required` |
| `event:request/context.data.systemPromptUpdate` | `optional-property-added` | `not-required` |
| `event:request/header.data.header.system` | `property-removed` | `review-required` |
| `event:system/message` | `root-added` | `review-required` |
| `event:tool/code-dispatch` | `root-removed` | `review-required` |
| `event:tool/code-dispatch-start` | `root-removed` | `review-required` |
| `event:tool/ptc-dispatch` | `root-added` | `not-required` |
| `event:tool/ptc-dispatch-start` | `root-added` | `not-required` |
| `event:tool/result.surfaceOp` | `property-made-required` | `review-required` |
| `event:tool/result.surfaceOp.end` | `property-removed` | `review-required` |
| `event:tool/result.surfaceOp.start` | `property-removed` | `review-required` |
| `event:tool/result.surfaceOp.endSeq` | `required-property-added` | `review-required` |
| `event:tool/result.surfaceOp.startSeq` | `required-property-added` | `review-required` |
| `event:user/message.surfaceOp` | `property-made-required` | `review-required` |
| `event:user/message.surfaceOp.end` | `property-removed` | `review-required` |
| `event:user/message.surfaceOp.start` | `property-removed` | `review-required` |
| `event:user/message.surfaceOp.endSeq` | `required-property-added` | `review-required` |
| `event:user/message.surfaceOp.startSeq` | `required-property-added` | `review-required` |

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
