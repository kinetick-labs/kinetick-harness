---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.3-alpha.1."
kind: persistence-release
---

# Persistence release: kh-v0.1.3-alpha.1

## Summary

The writer format advances from 0 to 2 across these tags: the JSONL header replaces seedLength with required isSeeded, and session/end-seed gains optional inherited. assistant/chunk is removed, assistant/attempt is added, and assistant/message gains a required stream array. Team event payload versions advance from 1 to 2, alongside changes to shared content types and optional capturedFormatVersion/sessionFormatVersion metadata.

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
| Source tag | `kh-v0.1.3-alpha.1` |
| Source date | 2026-09-04T09:16:23.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.2-rc.1](kh-v0.1.2-rc.1.md) |
| Session writer version | 2 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->54 roots / 425 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.3-alpha.1.schema.json](kh-v0.1.3-alpha.1.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 2`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.3-alpha.1
previous: kh-v0.1.2-rc.1
sessionFormatVersion: 2
changes:
  - root: JsonlHeaderLine
    before: a4b05e818819c7d4bd13ed9c6439c000f8e5641f1b1af6600b4f394492e87ec0
    after: 15ac621447c0e2e70cd0e3275758a984dc4f2d4d67f4f25262134db0458f6231
  - root: SessionHeader
    before: 20b3b1b0e944c358c8b46fccff3c9ddf76be6960d05eb9bcddcfa2837fba7ba8
    after: 9caf255e269339e0d5039de845c72712ed22cecfa87ba87e14a6dd59235c7aea
  - root: event:agent/inbox/spliced
    before: b49dd7342f842a8aa3ab87e504224d244344c7672ed4f7ef85660511ae3a7bb1
    after: 243543472713d12cca7d5e2397b4e5bb4200b598f7d7f462afb0416e0a553a10
  - root: event:assistant/attempt
    before: null
    after: a9f8799185d38e9dbfc67b52d8f4d7c6261dc91f915e4d3f4de9264207158274
  - root: event:assistant/chunk
    before: c5b9464baee69bbbf96b0786812f462eba66cc2dc66f090962fd86ec9583a532
    after: null
  - root: event:assistant/message
    before: 8a199107c480ead27e9d3195e5b95a2771c5396308a0d6f1968bfb6aee81a526
    after: 1363a58b4c681eb6cd58742dbe54256f23c03585c2aad6c18ea2d39c9a71547e
  - root: event:compaction/summary
    before: 983dca4036df5a01c2c2d05965a521e61b88e734d0266bb4343b86e277e5df9d
    after: 67bbe3c3d984f46594e01d798195039eabaa081b42c8fe3ab6804d48a4e09d31
  - root: event:session-log-deepseek/delivery-accepted
    before: 6662acdad8e3e95026ffdb51e1209f021d3b523f7832797b3fe53f576f360b86
    after: d7691aa91ab7a480d23ed45147ec6758d7efa90815bd3de4f406aabf066cedc4
  - root: event:session/end-seed
    before: ef15da1e9ac3303739c5f3e741996d8ee7f1f0c8e29631d831f6d610698b5598
    after: a1ebc36f88e9d5134aa318fdc8f196aada4185580b28daf7603896cc2b8a5444
  - root: event:session/title-llm-request
    before: 0162f47afcd02e3ae7c5bd6bffc54bd3a7f39dcb9b1e9b94b84a0374297657e0
    after: 3d31a324c5e70e4b4b865dd19a75cfb72630573f33956b3b3084d4348826406d
  - root: event:team/member
    before: 536e3da0e708d04fb1991cbf3a713438283bd2db986ccd1ad54d0b243c516940
    after: 57f7ef0d002ccb45e7435b409ad9fff47dde4a9010eb26effbfee8415cb1cd94
  - root: event:team/message/delivered
    before: 73839f454cbe698229ec3ebdc78cbe32b8b88c14eb999f0758c272f7c5dbcf60
    after: 4f874439292e42b9869a99833ae283606c3b7acf47ba0fd04e09277a0c5aeda7
  - root: event:team/message/queued
    before: bf5a01c343059b18055f5c145ac3240296d0a78a2c5c2fe214111a390bc024e3
    after: 15de2744961779ec12c92f03a687a413ad98ba182776f1f3c128b2f3259c97e4
  - root: event:team/task
    before: 60b0d8e80b253993397ac27515b2fe5f25c17d246bcae24a90a364be8ee4b0b7
    after: 9cd783dededf3720cd65e9e9ac0dd181237c47bdefe2d5f95a84c648c54fd285
  - root: event:tool/code-dispatch
    before: 6434d91546aeb051dc00149d5be9ed22a78224d1b7b6a1ebaed99d9d450f3d11
    after: 621127a350c43e53e55d568f2423f10e34ec95804692331695c7f74755150220
  - root: event:tool/result
    before: 30743d4832e26c95873f61513956c1368802a08bcd995b78c41de2e6e6e9a327
    after: 8a19e85f6352f0f869a66aedcbf725c38521e0fc70093046cbf8029898d57745
  - root: event:user/message
    before: eefdc82175e708436439e1899c92b626a2d73a7cbe1fb006678b0de193dcdf03
    after: 4609ed9cb2983c4fa266c6b912fb0e9eecf283ac8f2e875e775027f353a799d9
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 17 changed roots and 25 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `JsonlHeaderLine.seedLength` | `property-removed` | `review-required` |
| `JsonlHeaderLine.isSeeded` | `required-property-added` | `review-required` |
| `SessionHeader.version` | `type-changed` | `review-required` |
| `event:agent/inbox/spliced.data.inserted[].content[]` | `union-variants-changed` | `review-required` |
| `event:agent/inbox/spliced.data.inserted[].source.references[].capturedFormatVersion` | `optional-property-added` | `not-required` |
| `event:assistant/attempt` | `root-added` | `not-required` |
| `event:assistant/chunk` | `root-removed` | `review-required` |
| `event:assistant/message.data.message.content[]` | `union-variants-changed` | `review-required` |
| `event:assistant/message.data.stream` | `required-property-added` | `review-required` |
| `event:compaction/summary.data` | `union-variants-changed` | `review-required` |
| `event:session-log-deepseek/delivery-accepted.data.sessionFormatVersion` | `optional-property-added` | `not-required` |
| `event:session/end-seed.data.inherited` | `optional-property-added` | `not-required` |
| `event:session/end-seed.data` | `index-signature-changed` | `review-required` |
| `event:session/title-llm-request.data.messages[].content[]` | `union-variants-changed` | `review-required` |
| `event:session/title-llm-request.data.messages[].source.references[].capturedFormatVersion` | `optional-property-added` | `not-required` |
| `event:team/member.data.version` | `type-changed` | `review-required` |
| `event:team/message/delivered.data.version` | `type-changed` | `review-required` |
| `event:team/message/queued.data.message.content[]` | `union-variants-changed` | `review-required` |
| `event:team/message/queued.data.message.delivery` | `property-removed` | `review-required` |
| `event:team/message/queued.data.version` | `type-changed` | `review-required` |
| `event:team/task.data.version` | `type-changed` | `review-required` |
| `event:tool/code-dispatch.data.content[]` | `union-variants-changed` | `review-required` |
| `event:tool/result.data.message.content[0].content[]` | `union-variants-changed` | `review-required` |
| `event:user/message.data.content[]` | `union-variants-changed` | `review-required` |
| `event:user/message.data.source.references[].capturedFormatVersion` | `optional-property-added` | `not-required` |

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
