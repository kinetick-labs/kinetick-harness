---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-09-14-image-offload

## Summary

Record selected image occurrences with the image/offload event and derive their offloaded marks through the owning plugin's message projection.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-09-14-image-offload
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-09-11-initial"
    after: "738d948f7bd1f3192bf4953fcda74a3156c735736fd480b5c3a68de550e2f1f5"
    decision: same-version
  - root: "event:assistant/attempt"
    previous: "2026-09-11-initial"
    after: "3536dfe4eb84cb53bf158c2c0350592aac742a32cce4607627ec34202ad8efe2"
    decision: same-version
  - root: "event:assistant/message"
    previous: "2026-09-11-initial"
    after: "5ebd5ca07d02a5dc435fbe57947b363eae86b44cfb7be5469895c83574e461b6"
    decision: same-version
  - root: "event:compaction/summary"
    previous: "2026-09-11-initial"
    after: "283cf46c3381976dff72ef3aa371b8c6dea7732f18070e1a91308853cb20f389"
    decision: same-version
  - root: "event:image/offload"
    previous: null
    after: "97008ce6fa1f313c84794d4a24c203b866df791376bc1a46156ab75465eb3061"
    decision: same-version
  - root: "event:llm/retry"
    previous: "2026-09-11-initial"
    after: "6fbaad708df4acbd1b97940284cf1742a187e41a52e6440799a5e55165e7b13a"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-09-11-initial"
    after: "a8da4d5e6c3d2272b8f0b1fa9639879b16c411ea32a67ee98893fb7d99c97ea4"
    decision: same-version
  - root: "event:system/message"
    previous: "2026-09-11-initial"
    after: "f55e43322af88066fe08eab21612548b281e0122d0f6bf0bf316a762a0dc6358"
    decision: same-version
  - root: "event:team/message/queued"
    previous: "2026-09-11-initial"
    after: "af774c8ac977a7da43355f7da3485f605f7a244d333b9201da455a5b3a220769"
    decision: same-version
  - root: "event:tool/ptc-dispatch"
    previous: "2026-09-12-auto-review-error-metadata"
    after: "b2f1fdbfc7c49559c398c0e7afb817fbe3ed4f8c26dad3f7faed77902839f6d5"
    decision: same-version
  - root: "event:tool/result"
    previous: "2026-09-12-auto-review-error-metadata"
    after: "276c6bef44895f871288ebf38b805ac37d23e520c896580a262d65fb18020df6"
    decision: same-version
  - root: "event:turn/end"
    previous: "2026-09-11-initial"
    after: "ed1b5fa281675cdb9258ec600b077ecacdb8cb099ccf3f4638ab6f21a0726f15"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-09-11-initial"
    after: "fbc1723a5608f873a23399da5b645f334a64678a0ccbf92c0e983cb7583a2a48"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing logs remain readable. The optional offloaded image field leaves unmarked occurrences retained. The new event is required on read: older builds that do not recognize image/offload refuse those logs, and current readers require its message projection. Event envelopes and structural Session format versions are unchanged.

<a id="verification"></a>
## Verification

Session and image-offload tests cover event validation, immutable message projection, missing interpreters, restore, and retry. The focused 1,144-test run and two TypeScript image snapshots pass. The Python advanced SDK recording was refreshed through the built kh profile and includes the standalone image/offload event.

<a id="dev-note"></a>
## Dev Note

None.
