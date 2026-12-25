---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.0.1-rc.2."
kind: persistence-release
---

# Persistence release: kh-v0.0.1-rc.2

## Summary

The event envelope gains optional ignorable, and schedule/change plus four tool-workflow events are added. The writer format remains 0.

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
| Source tag | `kh-v0.0.1-rc.2` |
| Source date | 2026-08-11T15:04:55.000Z |
| Release record | Tag only; no release object. |
| Previous release | [kh-v0.0.1-rc.1](kh-v0.0.1-rc.1.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->47 roots / 374 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.0.1-rc.2.schema.json](kh-v0.0.1-rc.2.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.0.1-rc.2
previous: kh-v0.0.1-rc.1
sessionFormatVersion: 0
changes:
  - root: SessionEventEnvelope
    before: b7943374891af9e2151c044237b654e552cac1ae93e3b0775f64b22d9352236f
    after: 3343803c048176270bda5aa3cc608d0eb71194a00959b3d065766f6e06001dea
  - root: event:agent-preset/selected
    before: 5ef4fd35cace6bb04445a0d09447933a1e2eb67c69c14702c0bba5b22f71cdb1
    after: 39e8bbb34d10ac355d6bc251e8d182bfa7c1c30504268fe61d25e071ae5fc010
  - root: event:agent/inbox/spliced
    before: ec7c3d77a86ac80f59a5db86cf5e76392f4c5f478bff9799e4156b6605a41a10
    after: 7b640b263e29db2fbb4da69af7e1f8d578a2bc841f0d54529a0304cc58ffb1e1
  - root: event:approval/asked
    before: 5191ae34ccb7add818b95cf06343bcf03dcb79b67ded1e406c4f9f98954d473b
    after: 16777d072a72d6543924a586c3a53789ffb3886d6b2056d472fda38025e43b08
  - root: event:approval/decided
    before: 8d59e75185108e7bb0e0259d0db7ffc5488e579d5a7e708a77f0193c8c6a8253
    after: ab52f28b0cb94b76a6ebd52cc57f252e325287e9b8b1b136af7b18e425167023
  - root: event:approval/policy
    before: 645bb0d2b731b6699f24a26501c70dbbbe84e3f19d01dad4ec297eaf3611cb1f
    after: 90c8fc2478291e787dc8c76207bab993ffc18abc1af75b892e223e64ac57313a
  - root: event:assistant/chunk
    before: e2aff725303854aa2861d007de2892108d697d921b7347c057b17aec2d3bfddc
    after: d00015bc1c357718a601a17809c78622edf0f1a737f803bd265704c944b195ff
  - root: event:assistant/message
    before: de855c52a68c54b6f279315a655caac929fa00a30b3e6df6c15cb37d90d24049
    after: 322721bc3858339928e3278e13d08e53f19ab015cbb4e25b218a2b94fbbcfd11
  - root: event:command/done
    before: d24873b604316a71b97450721d197b8c5e9680a16ce651cf26878f03f1bf7715
    after: 68e3e0835652fe1eb78b83a880b55c75fb7696381444bd7d800766ac67f5a108
  - root: event:command/run
    before: ee46d7c9adee19cdf13adf8789196d341edaff082d1c26c274284127066ac8b5
    after: 34113764a91cb5647acc0e612c349be825bc456c2c1fb13a6d62aa630cc5b47a
  - root: event:compact/end
    before: c9510f48ae2ae7d8b68b787c35871d1b9a07f1bcb36a51c63bb733ce8b44ae19
    after: 8dd205a6dfa19a9b76443342a69b73f715db4576f0c4e64030c977b8dcbb4120
  - root: event:compact/prune
    before: 19405d2913aac8b5b0b8ddf5dad392571c6d093e2b0b7312e1e6944eb2cda37a
    after: c84005b17ab8fa324283f0159cf190169857501088a73bb63ab0484e944f0af6
  - root: event:compact/start
    before: 47e3e78789de509538f0eb1930ff1ecd7a0ef8d468eee6e33b4a46d36f8b5c8c
    after: f1c010c8443c87268afc637a18fecaa302145852e0746281f0271dbd2747232b
  - root: event:compact/summary
    before: b4e18cd53a5a6d08648dcd07ab0bc69b6dcb0a7a55b7b39a2a71ef1f140a4097
    after: 6f10f2b700054d9564941c794815f75759859a339320980e4e758895f1f35ade
  - root: event:feedback/record
    before: 11c9d1f55d4bb6edb657887cd002fd87c10ff8e24fba51b7afbabd9241f4ad13
    after: 5116f84be27240307941f321c587ce0c93f0b42bb13a04edd7d93a8a106bd553
  - root: event:goal/change
    before: 08da9f36a4e38c15fa0043e5d0893aa2df298afe88950baa5f97f989d0ef7444
    after: b97b7ee48e4c9f896b2439e75d201116a34a122352c6a072de9f3b14bdf0fa72
  - root: event:hook/invoked
    before: 18ef0ffefdc3d4ab6655af603943c7b21bc6b8552601e131b3a5875fb9268277
    after: 315e86254c7be5d477af8257627c26628df9b232d3851f0036bbe4d53f3c1ca8
  - root: event:hook/result
    before: f95578261d271b927936c1521858ad64807bf170650d57358d394616093cbf11
    after: b715ee3d4046a6a3ab45ebcbf5470b1e819d9fdfcb3bea40c4c538f093dcff9c
  - root: event:llm/retry
    before: 95d0e44fd7db86249ebb292c31a7953a8c8b7c6338cfdee5cf8924a72a5b0742
    after: 656dcbc8f321366b5ff08178add54ac2b162169182bb1caa48da18f2a03f7c61
  - root: event:llm/retry-started
    before: afb2f6047dc64d3bc9598c5632ff8eea66dd106c1717c2a8a2bf8adbff7853cd
    after: 8e28ec930ecf53969a74128321bcd4b3f68cb574153a9bed56c5d0b50a527449
  - root: event:permission/preset
    before: 33c7721f352803d121d044d7e09a82d8bd3d02d53c240249162f61e4ea883567
    after: f4e9bbe010cd17d7e4e088a692263c8a089321fbb93791697b248b290450d440
  - root: event:plan/mode
    before: a0b72b907f8497bfa12c1e1a5f1bac5e902b7543658577c288239fc4fed8bf51
    after: b1e178321d5930f0f1c9f5037194041e16b504f527ee5c2bbe8b284ca65a2cd5
  - root: event:request/context
    before: 357357dbccb02e18bfbafb2e23f457e36e01af5ba579cd5a51d9b7b48af01a0b
    after: a358347fa21f2f6d436875ed70b09e7cd77c4f97d2ec980eaa83bcb5017d2d79
  - root: event:request/header
    before: c24f46ba160ca2e3ef2840f4fb1eaedc1aa0d12fdd05ed2b627e2f5f7e4f544a
    after: ebca22ce364db55e1d54a7d3f78a964878e9a35d4365754c35c9c22271ccc892
  - root: event:sandbox/mode
    before: 8110a7fc396a715c5413f703a6e7dd8361f52d483a973b3d86a156178bbbace4
    after: 712134b3a8e1f2421364326ba1959a22b109419936c2c019b457d3147cfd0f75
  - root: event:schedule/change
    before: null
    after: 3c4a80468f1c0ad32a719f2814ccb0051db642d3d51c65e1fa649f9d7fcc5d5e
  - root: event:session/end-seed
    before: a0557ab191da3ae19729033a72f2fe0cca86293c567d2e723bcf3051fca3df22
    after: ef15da1e9ac3303739c5f3e741996d8ee7f1f0c8e29631d831f6d610698b5598
  - root: event:session/title
    before: ccbd59b33a570526927664a37ebd21b0a79dbf0d0a0b765f99fa0e245eb27d30
    after: 7c50d2a1d65decae38591aaba48fe220abe103b8427901ef6da00d59f6e3cb11
  - root: event:session/title-llm-request
    before: 12f9ca1408bfacb0924cc3c1f74dbef14159eeca6b5dbaf5251789907147a864
    after: f6c57249b76d7a70efa89bc71b389b4388f6641103b20e55b3a2d421c3b4d181
  - root: event:step/end
    before: 340b778ca8f0a7403fb65c9bbe1ccc4ac58243f67b2f72328905876ab7054af8
    after: 71d7c78670c29271861c7c725aed779e9a5d8ba569c250de8974e515a2264170
  - root: event:step/start
    before: 1c02bd17face61cd8f4b7d662e346138235382dedfd3a0e9a0e324177c01bd05
    after: 7e4add96153bfb2a5afac4d775f8c2e5219fa7b16c60d1f5cb95658c3d2eebdc
  - root: event:subagent/descriptor
    before: 3e8e0841d4ef6f2b84dc77a31e4534bae8ec430ba652fa8f8fc3dc3844b68772
    after: cd23239f6faeb1f4cc99afa1d9529a69d610677c47688dea813287032c410bc7
  - root: event:todo/write
    before: ee8d2a6886059f869113f5d5f8c3aca33012b19b172c25adf671becd90bd69a6
    after: 1934c4bfc2b9c7708056eeb7fc0e5c3daaed42b23770f6b9da0005ac4cea048e
  - root: event:tool-workflow/agent-end
    before: null
    after: ecadbe5c16624351b7eda4fbe9ad37ee48a333d447faff56b634910a085e7aac
  - root: event:tool-workflow/agent-start
    before: null
    after: 33c1f3583b681665e9c4d8f207337f24e3b4c39baae6a9dc64a6b9e2f1d2ea79
  - root: event:tool-workflow/run-end
    before: null
    after: 1ae2565dde1d5ab2fdf68581185f165421dc690ff129ec502f0cfb9e219b98cc
  - root: event:tool-workflow/run-start
    before: null
    after: cf73a287e61b6335c47f91940343cf749d4bdb2b004cea34cdd83038a9d4a0d6
  - root: event:tool/call
    before: 567803d9c0a3e74ccc6c2aff960a78df24694899ce964693b4a4a3f48dec0ea3
    after: 0ac016a43012e0ed23cf92a2b20abaea00bbc7743556b593f9a5e164f69ebde2
  - root: event:tool/code-dispatch
    before: 274e28ae94cb28595e0d866337eb5b5dbdb811fcca46fa9507dcd9eab301c6dc
    after: ec20bdb08c71d0860408ab0bce4dff12bca8a9dd7fad99e8f0507390a2c61088
  - root: event:tool/code-dispatch-start
    before: 8474761bc956666cce2b0ce89dcb0c66980c00f34037d2b2071d98a480cb6f6a
    after: 83fa09f28c32e84fac5ffb21eddba373ec90fd98c44ee134503e9a927558d57a
  - root: event:tool/result
    before: 629fe5b2623ca6991e5eae8fae511ce06b6732b670718822ae0595b5dd626460
    after: c75c983d52f94d55658d6855ad33dfeb6397631009ae799928c4b03ba55eee2c
  - root: event:turn/end
    before: c944a3b1a332d43a03304d823c9f3f59164cf3bf076c388b7ab3fadc80f9aa49
    after: 0591fb3304e4b7c5e218bfcb04776be01e7f3f39ed1a73e104acb04252a35cad
  - root: event:turn/start
    before: 3ad3ea802c6b8a48217864560260111c722b2dd21d5369ec470cb01c11df6cbd
    after: 0efd6d1cb85dea54aa31ee00293376e7aa6819c233884d47e91a0702af0a9184
  - root: event:user/message
    before: a5ec2795d714f05a0a63a624521e87a142b4c76d774475ba62f4a654c4bb43a4
    after: 7cddd5d862b8da8fef93a6f78a96436146721fb9973c73b99049b32c9327775e
  - root: event:web/deepseek-search-llm-request
    before: c2896d7dc7b471bf0184328abc4fe66c62838739388e0159cfc0040d2ad60e93
    after: 61a7a091e1daebce0016e74495e03c8a11a718c764ea719cec1c7d7ad8f3e766
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 45 changed roots and 48 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `SessionEventEnvelope` | `union-variants-changed` | `review-required` |
| `event:agent-preset/selected.ignorable` | `optional-property-added` | `review-required` |
| `event:agent/inbox/spliced.data.inserted[].source` | `union-variants-changed` | `review-required` |
| `event:agent/inbox/spliced.ignorable` | `optional-property-added` | `review-required` |
| `event:approval/asked.ignorable` | `optional-property-added` | `review-required` |
| `event:approval/decided.ignorable` | `optional-property-added` | `review-required` |
| `event:approval/policy.ignorable` | `optional-property-added` | `review-required` |
| `event:assistant/chunk.ignorable` | `optional-property-added` | `review-required` |
| `event:assistant/message.ignorable` | `optional-property-added` | `review-required` |
| `event:command/done.ignorable` | `optional-property-added` | `review-required` |
| `event:command/run.ignorable` | `optional-property-added` | `review-required` |
| `event:compact/end.ignorable` | `optional-property-added` | `review-required` |
| `event:compact/prune.ignorable` | `optional-property-added` | `review-required` |
| `event:compact/start.ignorable` | `optional-property-added` | `review-required` |
| `event:compact/summary.ignorable` | `optional-property-added` | `review-required` |
| `event:feedback/record.ignorable` | `optional-property-added` | `review-required` |
| `event:goal/change.ignorable` | `optional-property-added` | `review-required` |
| `event:hook/invoked.ignorable` | `optional-property-added` | `review-required` |
| `event:hook/result.ignorable` | `optional-property-added` | `review-required` |
| `event:llm/retry.ignorable` | `optional-property-added` | `review-required` |
| `event:llm/retry-started.ignorable` | `optional-property-added` | `review-required` |
| `event:permission/preset.ignorable` | `optional-property-added` | `review-required` |
| `event:plan/mode.ignorable` | `optional-property-added` | `review-required` |
| `event:request/context.ignorable` | `optional-property-added` | `review-required` |
| `event:request/header.ignorable` | `optional-property-added` | `review-required` |
| `event:sandbox/mode.ignorable` | `optional-property-added` | `review-required` |
| `event:schedule/change` | `root-added` | `not-required` |
| `event:session/end-seed.ignorable` | `optional-property-added` | `review-required` |
| `event:session/title.ignorable` | `optional-property-added` | `review-required` |
| `event:session/title-llm-request.data.messages[].source` | `union-variants-changed` | `review-required` |
| `event:session/title-llm-request.ignorable` | `optional-property-added` | `review-required` |
| `event:step/end.ignorable` | `optional-property-added` | `review-required` |
| `event:step/start.ignorable` | `optional-property-added` | `review-required` |
| `event:subagent/descriptor.ignorable` | `optional-property-added` | `review-required` |
| `event:todo/write.ignorable` | `optional-property-added` | `review-required` |
| `event:tool-workflow/agent-end` | `root-added` | `not-required` |
| `event:tool-workflow/agent-start` | `root-added` | `not-required` |
| `event:tool-workflow/run-end` | `root-added` | `not-required` |
| `event:tool-workflow/run-start` | `root-added` | `not-required` |
| `event:tool/call.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/code-dispatch.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/code-dispatch-start.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/result.ignorable` | `optional-property-added` | `review-required` |
| `event:turn/end.ignorable` | `optional-property-added` | `review-required` |
| `event:turn/start.ignorable` | `optional-property-added` | `review-required` |
| `event:user/message.data.source` | `union-variants-changed` | `review-required` |
| `event:user/message.ignorable` | `optional-property-added` | `review-required` |
| `event:web/deepseek-search-llm-request.ignorable` | `optional-property-added` | `review-required` |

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
