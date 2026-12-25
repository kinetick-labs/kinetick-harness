---
description: "Retrospective Session persistence types and adjacent-release changes for kh-v0.0.1-rc.1."
kind: persistence-release
---

# Persistence release: kh-v0.0.1-rc.1

## Summary

This is the earliest available KH alpha/rc tag and establishes the historical baseline: 42 persistence roots and writer format 0.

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
| Source tag | `kh-v0.0.1-rc.1` |
| Source date | 2026-08-10T19:25:09.000Z |
| Release record | Tag only; no release object. |
| Previous release | Earliest available prerelease tag; no earlier comparison input. |
| Session writer version | 0 |
| Reconstructed inventory | <!-- persistence-release-inventory:start -->42 roots / 341 types<!-- persistence-release-inventory:end --> |
| This snapshot | [kh-v0.0.1-rc.1.schema.json](kh-v0.0.1-rc.1.schema.json) |

Source evidence for the writer version constant at this tag:

- `packages/core/session/src/types.ts`: `export const SESSION_FORMAT_VERSION = 0`

<a id="declaration"></a>
## Declaration

```yaml persistence-release
schemaVersion: 1
tag: kh-v0.0.1-rc.1
previous: null
sessionFormatVersion: 0
changes:
  - root: JsonlHeaderLine
    before: null
    after: a4b05e818819c7d4bd13ed9c6439c000f8e5641f1b1af6600b4f394492e87ec0
  - root: SessionEventEnvelope
    before: null
    after: b7943374891af9e2151c044237b654e552cac1ae93e3b0775f64b22d9352236f
  - root: SessionHeader
    before: null
    after: f7180faa27d3cbcfe3f490ad3f78a38aaac2a7ae8a89fc00aeec648209da8c17
  - root: event:agent-preset/selected
    before: null
    after: 5ef4fd35cace6bb04445a0d09447933a1e2eb67c69c14702c0bba5b22f71cdb1
  - root: event:agent/inbox/spliced
    before: null
    after: ec7c3d77a86ac80f59a5db86cf5e76392f4c5f478bff9799e4156b6605a41a10
  - root: event:approval/asked
    before: null
    after: 5191ae34ccb7add818b95cf06343bcf03dcb79b67ded1e406c4f9f98954d473b
  - root: event:approval/decided
    before: null
    after: 8d59e75185108e7bb0e0259d0db7ffc5488e579d5a7e708a77f0193c8c6a8253
  - root: event:approval/policy
    before: null
    after: 645bb0d2b731b6699f24a26501c70dbbbe84e3f19d01dad4ec297eaf3611cb1f
  - root: event:assistant/chunk
    before: null
    after: e2aff725303854aa2861d007de2892108d697d921b7347c057b17aec2d3bfddc
  - root: event:assistant/message
    before: null
    after: de855c52a68c54b6f279315a655caac929fa00a30b3e6df6c15cb37d90d24049
  - root: event:command/done
    before: null
    after: d24873b604316a71b97450721d197b8c5e9680a16ce651cf26878f03f1bf7715
  - root: event:command/run
    before: null
    after: ee46d7c9adee19cdf13adf8789196d341edaff082d1c26c274284127066ac8b5
  - root: event:compact/end
    before: null
    after: c9510f48ae2ae7d8b68b787c35871d1b9a07f1bcb36a51c63bb733ce8b44ae19
  - root: event:compact/prune
    before: null
    after: 19405d2913aac8b5b0b8ddf5dad392571c6d093e2b0b7312e1e6944eb2cda37a
  - root: event:compact/start
    before: null
    after: 47e3e78789de509538f0eb1930ff1ecd7a0ef8d468eee6e33b4a46d36f8b5c8c
  - root: event:compact/summary
    before: null
    after: b4e18cd53a5a6d08648dcd07ab0bc69b6dcb0a7a55b7b39a2a71ef1f140a4097
  - root: event:feedback/record
    before: null
    after: 11c9d1f55d4bb6edb657887cd002fd87c10ff8e24fba51b7afbabd9241f4ad13
  - root: event:goal/change
    before: null
    after: 08da9f36a4e38c15fa0043e5d0893aa2df298afe88950baa5f97f989d0ef7444
  - root: event:hook/invoked
    before: null
    after: 18ef0ffefdc3d4ab6655af603943c7b21bc6b8552601e131b3a5875fb9268277
  - root: event:hook/result
    before: null
    after: f95578261d271b927936c1521858ad64807bf170650d57358d394616093cbf11
  - root: event:llm/retry
    before: null
    after: 95d0e44fd7db86249ebb292c31a7953a8c8b7c6338cfdee5cf8924a72a5b0742
  - root: event:llm/retry-started
    before: null
    after: afb2f6047dc64d3bc9598c5632ff8eea66dd106c1717c2a8a2bf8adbff7853cd
  - root: event:permission/preset
    before: null
    after: 33c7721f352803d121d044d7e09a82d8bd3d02d53c240249162f61e4ea883567
  - root: event:plan/mode
    before: null
    after: a0b72b907f8497bfa12c1e1a5f1bac5e902b7543658577c288239fc4fed8bf51
  - root: event:request/context
    before: null
    after: 357357dbccb02e18bfbafb2e23f457e36e01af5ba579cd5a51d9b7b48af01a0b
  - root: event:request/header
    before: null
    after: c24f46ba160ca2e3ef2840f4fb1eaedc1aa0d12fdd05ed2b627e2f5f7e4f544a
  - root: event:sandbox/mode
    before: null
    after: 8110a7fc396a715c5413f703a6e7dd8361f52d483a973b3d86a156178bbbace4
  - root: event:session/end-seed
    before: null
    after: a0557ab191da3ae19729033a72f2fe0cca86293c567d2e723bcf3051fca3df22
  - root: event:session/title
    before: null
    after: ccbd59b33a570526927664a37ebd21b0a79dbf0d0a0b765f99fa0e245eb27d30
  - root: event:session/title-llm-request
    before: null
    after: 12f9ca1408bfacb0924cc3c1f74dbef14159eeca6b5dbaf5251789907147a864
  - root: event:step/end
    before: null
    after: 340b778ca8f0a7403fb65c9bbe1ccc4ac58243f67b2f72328905876ab7054af8
  - root: event:step/start
    before: null
    after: 1c02bd17face61cd8f4b7d662e346138235382dedfd3a0e9a0e324177c01bd05
  - root: event:subagent/descriptor
    before: null
    after: 3e8e0841d4ef6f2b84dc77a31e4534bae8ec430ba652fa8f8fc3dc3844b68772
  - root: event:todo/write
    before: null
    after: ee8d2a6886059f869113f5d5f8c3aca33012b19b172c25adf671becd90bd69a6
  - root: event:tool/call
    before: null
    after: 567803d9c0a3e74ccc6c2aff960a78df24694899ce964693b4a4a3f48dec0ea3
  - root: event:tool/code-dispatch
    before: null
    after: 274e28ae94cb28595e0d866337eb5b5dbdb811fcca46fa9507dcd9eab301c6dc
  - root: event:tool/code-dispatch-start
    before: null
    after: 8474761bc956666cce2b0ce89dcb0c66980c00f34037d2b2071d98a480cb6f6a
  - root: event:tool/result
    before: null
    after: 629fe5b2623ca6991e5eae8fae511ce06b6732b670718822ae0595b5dd626460
  - root: event:turn/end
    before: null
    after: c944a3b1a332d43a03304d823c9f3f59164cf3bf076c388b7ab3fadc80f9aa49
  - root: event:turn/start
    before: null
    after: 3ad3ea802c6b8a48217864560260111c722b2dd21d5369ec470cb01c11df6cbd
  - root: event:user/message
    before: null
    after: a5ec2795d714f05a0a63a624521e87a142b4c76d774475ba62f4a654c4bb43a4
  - root: event:web/deepseek-search-llm-request
    before: null
    after: c2896d7dc7b471bf0184328abc4fe66c62838739388e0159cfc0040d2ad60e93
```

<a id="changes"></a>
## Structural changes

<!-- persistence-release-changes:start -->

This entry establishes the historical comparison starting point. Its declaration lists every extracted root; it makes no compatibility judgment about earlier versions.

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
