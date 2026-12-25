---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.3-alpha.2."
kind: persistence-release
---

# Persistence release: kh-v0.1.3-alpha.2

## Summary

feedback/message-put and feedback/message-delete are added without changing the existing persistence root digests. The writer format remains 2.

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
| Source tag | `kh-v0.1.3-alpha.2` |
| Source date | 2026-09-07T11:45:35.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.3-alpha.1](kh-v0.1.3-alpha.1.md) |
| Session writer version | 2 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->56 roots / 435 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.3-alpha.2.schema.json](kh-v0.1.3-alpha.2.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 2`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.3-alpha.2
previous: kh-v0.1.3-alpha.1
sessionFormatVersion: 2
changes:
  - root: event:feedback/message-delete
    before: null
    after: a2e4b89c1b5e4155b3811b88daca067a20b7fce60942da322e9098aaab98bbe6
  - root: event:feedback/message-put
    before: null
    after: 7304c07843cb787641fb11d3ed8d30319d38ff20f47a37fa8d321298dd4b10a6
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 2 changed roots and 2 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `event:feedback/message-delete` | `root-added` | `not-required` |
| `event:feedback/message-put` | `root-added` | `not-required` |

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
