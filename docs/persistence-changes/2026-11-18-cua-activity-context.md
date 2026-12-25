---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-18-cua-activity-context


## Summary

Records a macOS window activity notice in the next model request.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-11-18-cua-activity-context
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-10-21-system-section-admissions"
    after: "a80eab8db6df0982de4e849eabea0cd74610d63bb9ce484637ba4c63fd0c9afc"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-10-21-system-section-admissions"
    after: "be56bb9e2ff9385f5bec5d2e6cc97c90659e79fcca6dcac521349e103337f842"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-10-21-system-section-admissions"
    after: "c65c3b23fa30584ef6812dc6188a4c8df539253587b1e6fac9afb895bbbf16a0"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-10-21-system-section-admissions"
    after: "f58f9189cb4d54d94b1a8009fdf1a1a044589522f994b77aa0dee1a2014c5b7f"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

The cua-activity source adds a discriminator variant without changing existing message payloads. Released V4 readers preserve unknown producer source metadata and message content; current readers continue to accept existing sources. Activity notices are advisory user-role context, not new control events, so the Session format version remains unchanged.

<a id="verification"></a>
## Verification

Released V4 attribution tests cover user and developer messages. The cua-native and cua-ptc replays cover window activity notices recorded before model requests.

<a id="dev-note"></a>
## Dev Note

None.
