---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.1-rc.2."
kind: persistence-release
---

# Persistence release: kh-v0.1.1-rc.2

## Summary

permission/preset removes origin, while attachment records gain optional originalDimensions across the message and tool payloads that reference them. The writer format remains 0.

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
| Source tag | `kh-v0.1.1-rc.2` |
| Source date | 2026-08-21T12:03:37.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.1-rc.1](kh-v0.1.1-rc.1.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->51 roots / 404 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.1-rc.2.schema.json](kh-v0.1.1-rc.2.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.1-rc.2
previous: kh-v0.1.1-rc.1
sessionFormatVersion: 0
changes:
  - root: event:agent/inbox/spliced
    before: 42aa528bb60321352035e9092d5dcef3476850801b980fbea9406a3b3b18be29
    after: 20c5f03986cfe7787ae46dd7ebbb36d36c04a01330b557cf9a141e998cea0ea8
  - root: event:assistant/chunk
    before: bdc36f0c10b7007478163a8cbd9a8557c0d439fbbf8da446360146ad60b86f23
    after: 6861b4c2692876ec817f23f0c24a71ec46d8c70b817ce725252287e46ff3bf0f
  - root: event:assistant/message
    before: 7e75731597103e81ed79227bc9ca43409fced72ffdf73ddd0681a0ae66148ca0
    after: 1dee2f3a73db5a4034deabd337ab18529a04321b1aeb69c88e6471c151a4c6a6
  - root: event:compaction/summary
    before: 32600694da6d6f29ba4ad3cf4fb7d0f06a2d6e38cf762cc71d6f0d9d3d740b99
    after: 3926991c0c037e7b7f87a5586932b32c724f4ecdd6bb4958c3c1631c4281e8d0
  - root: event:permission/preset
    before: 7b46b9f61f38decb5304a4cc1d40f85747c3446e1e8ad6af6dbc05d7dd44b2c2
    after: f4e9bbe010cd17d7e4e088a692263c8a089321fbb93791697b248b290450d440
  - root: event:session/title-llm-request
    before: 9c7b8590ed23986c3cb70f696fca13fd9969641fe1485cb938d12b574ba183b7
    after: febeb604d4d71d085a21a414f5015ce6a5e80bf94cfcc3f7483f23effc46c1d1
  - root: event:team/message/queued
    before: 2669a21a27949bd2270f902b6b4ee5b1ea78cd1562d1481aee22eaede2c5e215
    after: bf5a01c343059b18055f5c145ac3240296d0a78a2c5c2fe214111a390bc024e3
  - root: event:tool/code-dispatch
    before: ec20bdb08c71d0860408ab0bce4dff12bca8a9dd7fad99e8f0507390a2c61088
    after: 6434d91546aeb051dc00149d5be9ed22a78224d1b7b6a1ebaed99d9d450f3d11
  - root: event:tool/result
    before: c75c983d52f94d55658d6855ad33dfeb6397631009ae799928c4b03ba55eee2c
    after: 30743d4832e26c95873f61513956c1368802a08bcd995b78c41de2e6e6e9a327
  - root: event:user/message
    before: e358f77b2b77829b36ee459942b1f1ba4cb2b81bbf0ffdfdf046d44a43fa5be6
    after: f8671609d5f1b63de4ef0bd3a47afdd44012f77115079dccdc1d4330ab88fd4f
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 10 changed roots and 11 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `event:agent/inbox/spliced.data.inserted[].content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:assistant/chunk.data.chunk.block.attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:assistant/message.data.message.content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:compaction/summary.data.rawOutput[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:compaction/summary.data.summary[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:permission/preset.data.origin` | `property-removed` | `review-required` |
| `event:session/title-llm-request.data.messages[].content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:team/message/queued.data.message.content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:tool/code-dispatch.data.content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:tool/result.data.message.content[0].content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |
| `event:user/message.data.content[].attachment.originalDimensions` | `optional-property-added` | `not-required` |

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
