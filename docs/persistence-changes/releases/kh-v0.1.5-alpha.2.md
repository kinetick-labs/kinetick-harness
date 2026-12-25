---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.5-alpha.2."
kind: persistence-release
---

# Persistence release: kh-v0.1.5-alpha.2

## Summary

deliverables/presented and subagent/catalog are added. Feedback records gain optional category, feedback/record text becomes optional, and the writer format remains 3.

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
| Source tag | `kh-v0.1.5-alpha.2` |
| Source date | 2026-09-09T14:13:03.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.5-alpha.1](kh-v0.1.5-alpha.1.md) |
| Session writer version | 3 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->59 roots / 462 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.5-alpha.2.schema.json](kh-v0.1.5-alpha.2.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 3`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.5-alpha.2
previous: kh-v0.1.5-alpha.1
sessionFormatVersion: 3
changes:
  - root: event:deliverables/presented
    before: null
    after: 4f91f5bac163595fd286de5f0b672ae1a026bfd7e2163b0f9235a1bc95c73cae
  - root: event:feedback/message-put
    before: 7304c07843cb787641fb11d3ed8d30319d38ff20f47a37fa8d321298dd4b10a6
    after: b7fd80b7c606cd963d847b9218e036dceb0a5a85273beb978cef2b31376a4c6e
  - root: event:feedback/record
    before: 5116f84be27240307941f321c587ce0c93f0b42bb13a04edd7d93a8a106bd553
    after: e28d07d9a01d3242e2fb56f6eaf3d837f3f6ee599d691bc844438dda63431518
  - root: event:subagent/catalog
    before: null
    after: dd6c56933c18e67012f60da575252f912fffc23ddcdab00005a5df4620e9eff4
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 4 changed roots and 5 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `event:deliverables/presented` | `root-added` | `not-required` |
| `event:feedback/message-put.data.item.category` | `optional-property-added` | `not-required` |
| `event:feedback/record.data.text` | `property-made-optional` | `not-required` |
| `event:feedback/record.data.category` | `optional-property-added` | `not-required` |
| `event:subagent/catalog` | `root-added` | `not-required` |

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
