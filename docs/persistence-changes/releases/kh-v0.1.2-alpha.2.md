---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.1.2-alpha.2."
kind: persistence-release
---

# Persistence release: kh-v0.1.2-alpha.2

## Summary

The envelope restores optional ignorable. The writer format remains 0.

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
| Source tag | `kh-v0.1.2-alpha.2` |
| Source date | 2026-08-30T13:37:53.000Z |
| Release record | Release object present. |
| Previous release | [kh-v0.1.2-alpha.1](kh-v0.1.2-alpha.1.md) |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->54 roots / 417 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.1.2-alpha.2.schema.json](kh-v0.1.2-alpha.2.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.1.2-alpha.2
previous: kh-v0.1.2-alpha.1
sessionFormatVersion: 0
changes:
  - root: SessionEventEnvelope
    before: b7943374891af9e2151c044237b654e552cac1ae93e3b0775f64b22d9352236f
    after: 3343803c048176270bda5aa3cc608d0eb71194a00959b3d065766f6e06001dea
  - root: event:agent-preset/selected
    before: 5ef4fd35cace6bb04445a0d09447933a1e2eb67c69c14702c0bba5b22f71cdb1
    after: 39e8bbb34d10ac355d6bc251e8d182bfa7c1c30504268fe61d25e071ae5fc010
  - root: event:agent/inbox/spliced
    before: 2ff0a9b993c645942fb550ea8f64bd8446c9ed7300c462c5dda1ead88e26755e
    after: 7e104bd1c04b174ef76ed6c450883de43e2b6b088f185a0cb877650fc8ecc478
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
    before: 94b32c00a8e92c893d99aa851cdc3e2513715a81a71c4249a13e29bb962f9d05
    after: c5b9464baee69bbbf96b0786812f462eba66cc2dc66f090962fd86ec9583a532
  - root: event:assistant/message
    before: 95ccd4bb70f1e8efd3230e128805a8dd964143eb0c99eadb03e45d05f21e56b0
    after: 8a199107c480ead27e9d3195e5b95a2771c5396308a0d6f1968bfb6aee81a526
  - root: event:command/done
    before: d24873b604316a71b97450721d197b8c5e9680a16ce651cf26878f03f1bf7715
    after: 68e3e0835652fe1eb78b83a880b55c75fb7696381444bd7d800766ac67f5a108
  - root: event:command/run
    before: ee46d7c9adee19cdf13adf8789196d341edaff082d1c26c274284127066ac8b5
    after: 34113764a91cb5647acc0e612c349be825bc456c2c1fb13a6d62aa630cc5b47a
  - root: event:compaction/end
    before: aebd3c7949e10cb9aada768b3e76b440dfcab46d6e06e2100181f2c5701a5a79
    after: 6df5c7107bf2e056724289d38c17f975b16ce64c7a4a9e105a21ee4e2058c605
  - root: event:compaction/prune
    before: 1da7c57f95ac03e9e6883762e42f2964cafc91886298890001c2846df95a91c3
    after: 4ce634b84b50b9646f40084e7c04f161e7c8ca9bec99301a28eddc1d915e44d1
  - root: event:compaction/start
    before: 55ddfc7366687036cd67ffc368304dceee7b97f08667e5512d0c73c000faea0a
    after: e6516dbfaaeb1dbb48c0e0ec8f2d3c446496b73c2ab8c50e9783b5b5395bfd45
  - root: event:compaction/summary
    before: 6ccdab68d8149039548cc9bc072a5f175acb53a917cf912f4285f8a604438eee
    after: 983dca4036df5a01c2c2d05965a521e61b88e734d0266bb4343b86e277e5df9d
  - root: event:feedback/record
    before: 11c9d1f55d4bb6edb657887cd002fd87c10ff8e24fba51b7afbabd9241f4ad13
    after: 5116f84be27240307941f321c587ce0c93f0b42bb13a04edd7d93a8a106bd553
  - root: event:goal/change
    before: 08da9f36a4e38c15fa0043e5d0893aa2df298afe88950baa5f97f989d0ef7444
    after: b97b7ee48e4c9f896b2439e75d201116a34a122352c6a072de9f3b14bdf0fa72
  - root: event:hook/invoked
    before: 8a09418c14a3531be4aa6c2ef53c1678d0065d8dd9125bfed3a7808607df0469
    after: 9e36096adc4f5748e5e0097fd9a7dfb2de5135cd22e941f6e7c28813c523d067
  - root: event:hook/result
    before: f95578261d271b927936c1521858ad64807bf170650d57358d394616093cbf11
    after: b715ee3d4046a6a3ab45ebcbf5470b1e819d9fdfcb3bea40c4c538f093dcff9c
  - root: event:llm/retry
    before: 95d0e44fd7db86249ebb292c31a7953a8c8b7c6338cfdee5cf8924a72a5b0742
    after: 656dcbc8f321366b5ff08178add54ac2b162169182bb1caa48da18f2a03f7c61
  - root: event:llm/retry-started
    before: afb2f6047dc64d3bc9598c5632ff8eea66dd106c1717c2a8a2bf8adbff7853cd
    after: 8e28ec930ecf53969a74128321bcd4b3f68cb574153a9bed56c5d0b50a527449
  - root: event:model/selection
    before: 3b227f0c052e2f4e79f96bc26217939454d2db66cd566a58ad3e2c735d6a6740
    after: dec10c142f632fb3c16774cee37c3551b6d509b35c5a854a85f494ada2ffe216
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
    before: c9e3bbb2750dd84cc32aec343a1e479b54036b8af65b74b6c07349245dc25a1a
    after: 68f046fea499321b92cc1e87a0c214484555b8aca442a3222a331105ab8cc654
  - root: event:sandbox/mode
    before: 8110a7fc396a715c5413f703a6e7dd8361f52d483a973b3d86a156178bbbace4
    after: 712134b3a8e1f2421364326ba1959a22b109419936c2c019b457d3147cfd0f75
  - root: event:schedule/change
    before: fa9c93d520aac30de4f42dc25f0161e2f74a1d089f78c0c47e208583ed4209b6
    after: 3c4a80468f1c0ad32a719f2814ccb0051db642d3d51c65e1fa649f9d7fcc5d5e
  - root: event:session-log-deepseek/delivery-accepted
    before: 1fddfe3579c3674c205de9d4af80338a3982b510a4c5b751df3717c9d3caf636
    after: 6662acdad8e3e95026ffdb51e1209f021d3b523f7832797b3fe53f576f360b86
  - root: event:session/end-seed
    before: a0557ab191da3ae19729033a72f2fe0cca86293c567d2e723bcf3051fca3df22
    after: ef15da1e9ac3303739c5f3e741996d8ee7f1f0c8e29631d831f6d610698b5598
  - root: event:session/title
    before: ccbd59b33a570526927664a37ebd21b0a79dbf0d0a0b765f99fa0e245eb27d30
    after: 7c50d2a1d65decae38591aaba48fe220abe103b8427901ef6da00d59f6e3cb11
  - root: event:session/title-llm-request
    before: 8fa4cfbca774a5eee7a1e808a341fb6f14df860e682473a8e25ec7b554251efe
    after: a2f0a62e377c9482e281574fdb8e122c5191a2c7e3fae0b4384532ef0b8d6d55
  - root: event:step/end
    before: 340b778ca8f0a7403fb65c9bbe1ccc4ac58243f67b2f72328905876ab7054af8
    after: 71d7c78670c29271861c7c725aed779e9a5d8ba569c250de8974e515a2264170
  - root: event:step/start
    before: 1c02bd17face61cd8f4b7d662e346138235382dedfd3a0e9a0e324177c01bd05
    after: 7e4add96153bfb2a5afac4d775f8c2e5219fa7b16c60d1f5cb95658c3d2eebdc
  - root: event:subagent/descriptor
    before: 30150ef89f1c8a4b18d389c358de595dd16a0e0a20b4461e350e0eaef50a6a0b
    after: 75e79b9913966e11858b943c3a0a2b046f4d976567e3355dc0d32d2d51d5ead2
  - root: event:subagent/model-selection-policy
    before: 0f51847de713327288eceba82923b0ce622f15fe49583965cce084c997dd11e2
    after: 9aaac875950888192d702da1a34786a4e28cc93577e0e445503e535371afb6db
  - root: event:team/member
    before: 34b92ff39ee7f1010b59aa3f7b926ca128fe94810550bccd969f91062637b160
    after: 536e3da0e708d04fb1991cbf3a713438283bd2db986ccd1ad54d0b243c516940
  - root: event:team/message/delivered
    before: da42c2b42f5d3f625ec89cad213b56d800e9488f151a4cac40a6d4834b4aedd5
    after: 73839f454cbe698229ec3ebdc78cbe32b8b88c14eb999f0758c272f7c5dbcf60
  - root: event:team/message/queued
    before: 0f32846d2a9bf9604231d28b50863577be5b27ebdf3d395fe443b9c5550ee99d
    after: bf5a01c343059b18055f5c145ac3240296d0a78a2c5c2fe214111a390bc024e3
  - root: event:team/task
    before: 5f75907f5a37b3f5102fe2e474b91ac7d9b360a95436f2da1db0834f22176009
    after: 60b0d8e80b253993397ac27515b2fe5f25c17d246bcae24a90a364be8ee4b0b7
  - root: event:todo/write
    before: ee8d2a6886059f869113f5d5f8c3aca33012b19b172c25adf671becd90bd69a6
    after: 1934c4bfc2b9c7708056eeb7fc0e5c3daaed42b23770f6b9da0005ac4cea048e
  - root: event:tool-workflow/agent-end
    before: 510709a2031d65dcc108fc6f5302550516b65f453dc95d8b29af75e43e747491
    after: ecadbe5c16624351b7eda4fbe9ad37ee48a333d447faff56b634910a085e7aac
  - root: event:tool-workflow/agent-start
    before: e896d31159462603521b15178bedab3b05039cbf36c337f987f277c693a2d984
    after: 33c1f3583b681665e9c4d8f207337f24e3b4c39baae6a9dc64a6b9e2f1d2ea79
  - root: event:tool-workflow/run-end
    before: 70282f4ad8fbb6f844f712918de96a5a3fe4bd60ee446bdafe533b8b48277429
    after: 1ae2565dde1d5ab2fdf68581185f165421dc690ff129ec502f0cfb9e219b98cc
  - root: event:tool-workflow/run-start
    before: 5971f8f1acb5d6d64dc0aa2326c6ea9c2199e5d6fb4304f3bfa12eb3e61cc8f1
    after: cf73a287e61b6335c47f91940343cf749d4bdb2b004cea34cdd83038a9d4a0d6
  - root: event:tool/call
    before: 567803d9c0a3e74ccc6c2aff960a78df24694899ce964693b4a4a3f48dec0ea3
    after: 0ac016a43012e0ed23cf92a2b20abaea00bbc7743556b593f9a5e164f69ebde2
  - root: event:tool/code-dispatch
    before: 42a53c8db6f8e8714bf2a6320392b392ae78d9a1ed9f2d5493b8c9e524023845
    after: 6434d91546aeb051dc00149d5be9ed22a78224d1b7b6a1ebaed99d9d450f3d11
  - root: event:tool/code-dispatch-start
    before: 8474761bc956666cce2b0ce89dcb0c66980c00f34037d2b2071d98a480cb6f6a
    after: 83fa09f28c32e84fac5ffb21eddba373ec90fd98c44ee134503e9a927558d57a
  - root: event:tool/result
    before: 3d15394b4451e2f47b1b741cbe80318ed26e8e9f03dac0a66060fbf22d575cba
    after: 30743d4832e26c95873f61513956c1368802a08bcd995b78c41de2e6e6e9a327
  - root: event:turn/end
    before: c944a3b1a332d43a03304d823c9f3f59164cf3bf076c388b7ab3fadc80f9aa49
    after: 0591fb3304e4b7c5e218bfcb04776be01e7f3f39ed1a73e104acb04252a35cad
  - root: event:turn/start
    before: 3ad3ea802c6b8a48217864560260111c722b2dd21d5369ec470cb01c11df6cbd
    after: 0efd6d1cb85dea54aa31ee00293376e7aa6819c233884d47e91a0702af0a9184
  - root: event:user/message
    before: d50320c0285030a66f8dfa70ac361357e19d7a105cc636b6702dc9aeed8dfd75
    after: 930504c6a0d732a557e3af66f63a175fde0865447eee801ea9ed7d124720579b
  - root: event:web/deepseek-search-llm-request
    before: c2896d7dc7b471bf0184328abc4fe66c62838739388e0159cfc0040d2ad60e93
    after: 61a7a091e1daebce0016e74495e03c8a11a718c764ea719cec1c7d7ad8f3e766
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

Detected 52 changed roots and 52 structural differences. The review requirement below is calculated using current rules for comparison only; it does not assert historical compliance, migration correctness, or runtime compatibility.

| Path | Change | Review requirement |
|---|---|---|
| `SessionEventEnvelope` | `union-variants-changed` | `review-required` |
| `event:agent-preset/selected.ignorable` | `optional-property-added` | `review-required` |
| `event:agent/inbox/spliced.ignorable` | `optional-property-added` | `review-required` |
| `event:approval/asked.ignorable` | `optional-property-added` | `review-required` |
| `event:approval/decided.ignorable` | `optional-property-added` | `review-required` |
| `event:approval/policy.ignorable` | `optional-property-added` | `review-required` |
| `event:assistant/chunk.ignorable` | `optional-property-added` | `review-required` |
| `event:assistant/message.ignorable` | `optional-property-added` | `review-required` |
| `event:command/done.ignorable` | `optional-property-added` | `review-required` |
| `event:command/run.ignorable` | `optional-property-added` | `review-required` |
| `event:compaction/end.ignorable` | `optional-property-added` | `review-required` |
| `event:compaction/prune.ignorable` | `optional-property-added` | `review-required` |
| `event:compaction/start.ignorable` | `optional-property-added` | `review-required` |
| `event:compaction/summary.ignorable` | `optional-property-added` | `review-required` |
| `event:feedback/record.ignorable` | `optional-property-added` | `review-required` |
| `event:goal/change.ignorable` | `optional-property-added` | `review-required` |
| `event:hook/invoked.ignorable` | `optional-property-added` | `review-required` |
| `event:hook/result.ignorable` | `optional-property-added` | `review-required` |
| `event:llm/retry.ignorable` | `optional-property-added` | `review-required` |
| `event:llm/retry-started.ignorable` | `optional-property-added` | `review-required` |
| `event:model/selection.ignorable` | `optional-property-added` | `review-required` |
| `event:permission/preset.ignorable` | `optional-property-added` | `review-required` |
| `event:plan/mode.ignorable` | `optional-property-added` | `review-required` |
| `event:request/context.ignorable` | `optional-property-added` | `review-required` |
| `event:request/header.ignorable` | `optional-property-added` | `review-required` |
| `event:sandbox/mode.ignorable` | `optional-property-added` | `review-required` |
| `event:schedule/change.ignorable` | `optional-property-added` | `review-required` |
| `event:session-log-deepseek/delivery-accepted.ignorable` | `optional-property-added` | `review-required` |
| `event:session/end-seed.ignorable` | `optional-property-added` | `review-required` |
| `event:session/title.ignorable` | `optional-property-added` | `review-required` |
| `event:session/title-llm-request.ignorable` | `optional-property-added` | `review-required` |
| `event:step/end.ignorable` | `optional-property-added` | `review-required` |
| `event:step/start.ignorable` | `optional-property-added` | `review-required` |
| `event:subagent/descriptor.ignorable` | `optional-property-added` | `review-required` |
| `event:subagent/model-selection-policy.ignorable` | `optional-property-added` | `review-required` |
| `event:team/member.ignorable` | `optional-property-added` | `review-required` |
| `event:team/message/delivered.ignorable` | `optional-property-added` | `review-required` |
| `event:team/message/queued.ignorable` | `optional-property-added` | `review-required` |
| `event:team/task.ignorable` | `optional-property-added` | `review-required` |
| `event:todo/write.ignorable` | `optional-property-added` | `review-required` |
| `event:tool-workflow/agent-end.ignorable` | `optional-property-added` | `review-required` |
| `event:tool-workflow/agent-start.ignorable` | `optional-property-added` | `review-required` |
| `event:tool-workflow/run-end.ignorable` | `optional-property-added` | `review-required` |
| `event:tool-workflow/run-start.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/call.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/code-dispatch.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/code-dispatch-start.ignorable` | `optional-property-added` | `review-required` |
| `event:tool/result.ignorable` | `optional-property-added` | `review-required` |
| `event:turn/end.ignorable` | `optional-property-added` | `review-required` |
| `event:turn/start.ignorable` | `optional-property-added` | `review-required` |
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
