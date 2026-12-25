---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.2-alpha.4."
kind: persistence-release
---

# Persistence release: kh-v0.1.2-alpha.4

## Summary

The logical SessionHeader replaces optional seedLength with required isSeeded, while the physical JSONL header still declares seedLength. The subagent-report and coordinator user-message source variants become agent-message. The writer format remains 0.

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
| Source tag | `kh-v0.1.2-alpha.4` |
| Source date | 2026-09-01T15:37:26.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.2-alpha.3](kh-v0.1.2-alpha.3.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->54 roots / 415 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.2-alpha.4.schema.json](kh-v0.1.2-alpha.4.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.2-alpha.4
previous: kh-v0.1.2-alpha.3
sessionFormatVersion: 0
changes:
  - root: SessionHeader
    before: f7180faa27d3cbcfe3f490ad3f78a38aaac2a7ae8a89fc00aeec648209da8c17
    after: 20b3b1b0e944c358c8b46fccff3c9ddf76be6960d05eb9bcddcfa2837fba7ba8
  - root: event:agent/inbox/spliced
    before: 7e104bd1c04b174ef76ed6c450883de43e2b6b088f185a0cb877650fc8ecc478
    after: b49dd7342f842a8aa3ab87e504224d244344c7672ed4f7ef85660511ae3a7bb1
  - root: event:session/title-llm-request
    before: a2f0a62e377c9482e281574fdb8e122c5191a2c7e3fae0b4384532ef0b8d6d55
    after: 0162f47afcd02e3ae7c5bd6bffc54bd3a7f39dcb9b1e9b94b84a0374297657e0
  - root: event:user/message
    before: 930504c6a0d732a557e3af66f63a175fde0865447eee801ea9ed7d124720579b
    after: eefdc82175e708436439e1899c92b626a2d73a7cbe1fb006678b0de193dcdf03
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 4 changed roots and 5 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `SessionHeader.seedLength` | `property-removed` | `review-required` |
| `SessionHeader.isSeeded` | `required-property-added` | `review-required` |
| `event:agent/inbox/spliced.data.inserted[].source` | `union-variants-changed` | `review-required` |
| `event:session/title-llm-request.data.messages[].source` | `union-variants-changed` | `review-required` |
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
