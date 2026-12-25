---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-10-25-skill-catalog-incomplete


## Summary

Adds optional incomplete: true metadata to skill-catalog message sources when discovery returns only the currently readable skills.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-10-25-skill-catalog-incomplete
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-10-22-action-card-status"
    after: "2fb828df295873733688cd7b5ca6d8e7e978707ecfeec98bf405dee030e0f919"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-10-22-action-card-status"
    after: "77c4137da3d44359b3024bd4ca57b3f8ed6ba566fcf6c496174f892deaf4dd43"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-10-22-action-card-status"
    after: "6ba499624612d9780589e8b7f21b0a70c511e8ebc9cb27bdc372afcbb2ae4f3c"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-10-22-action-card-status"
    after: "1371bd50d4b90f19ef35d49da21e572c58af202156e30ee0d225e09c36daa317"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing catalogs omit the flag and remain complete. New readers compare both entries and completeness. Older readers accept the unchanged source discriminator and entry fields, preserve the already-rendered discovery warning in message content, and ignore the optional flag. No event discriminator, required field, or Session format version changes.

<a id="verification"></a>
## Verification

Focused skill-filesystem and tool-skill tests: 71 passed with 100% coverage for both changed source files. Keyless headless skill-root-isolation and skill-load snapshots: 2 passed; the isolation fixture logs the partial catalog and loads a readable skill despite a failing root.

<a id="dev-note"></a>
## Dev Note

None.
