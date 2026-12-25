---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-24-latest-reminder-source


## Summary

Adds the `latest-reminder` message source kind, emitted by the latest-reminder context plugin, to the attributed source slots of user, developer, inbox, and session-title request messages.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-24-latest-reminder-source
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-24-session-auto-resume-source"
    after: "ab1d4848404b3f76ecc87ed82fedf637d05aedade35bb76d90c0f60c9a3b38fa"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-session-auto-resume-source"
    after: "fed280f639c5d597ce37a25b0507a0d37319cdeac16d3432ec51516ea08b3d96"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-session-auto-resume-source"
    after: "fe2f62476650561d50a3f50985f82b1319addd54768aabaef8170af6b0321746"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-session-auto-resume-source"
    after: "36b054c794c20cc108253bf944975bf849dd2960feb9176192a9a104f5fa041c"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

The new source kind is an attribution-only addition under the existing session source attribution policy. Readers that do not recognize `latest-reminder` keep the message and its opaque source record, so the Session format version stays unchanged.

<a id="verification"></a>
## Verification

`pnpm run verify-persistence-changes`, `pnpm run verify-persistence-catalog`, and `pnpm run verify-persistence-formats` pass with this acknowledgement.

<a id="dev-note"></a>
## Dev Note

None.
