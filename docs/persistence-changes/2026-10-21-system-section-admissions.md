---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-10-21-system-section-admissions


## Summary

System messages attribute canonical text and optional notices to source IDs. Active records carry order and contentIndex, including empty text; retirement records omit both. After compaction, the next model attempt clears later system messages and resets the initial system message through ordinary single-node replacements.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-10-21-system-section-admissions
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-09-sdk-prompt-time-zone"
    after: "ce2a2d32c0f93255df4ff888fbe665bde37a773a19dbc3f8d72b020005ba21ae"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-09-sdk-prompt-time-zone"
    after: "12220c492daba13ae9216bb0babb9c748578be413470ee7b55a03563e8747c2a"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-09-sdk-prompt-time-zone"
    after: "d641e6176acf01efdedd6cbfe488c5a5840f5f93ca855bdc184e656d96954179"
    decision: same-version
  - root: "event:system/message"
    previous: "2026-09-16-session-format-v4"
    after: "2c7c7b3b8ecf8f5bd562dad82a70cd6e3ecf4e5c795cc41bc227dc3c99bb6822"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-09-sdk-prompt-time-zone"
    after: "c3a16de89751445176e856eae0a922451feb74171a7a7712c8b113c63725e46c"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing unattributed messages remain readable. Section metadata preserves model-visible text for readers that do not interpret attribution. Deferred rebuilding uses existing system/message events inside an open step and existing single-node replacement operations. No additional event, message projection, or relationship-validation exception is required; the released V4 reader accepts the writes. Session format version remains V4. The system admission projection state version advances to recover pending compaction and the current head from the log. Retirement removes the named source without reading order; older retirement records containing order remain readable.

<a id="verification"></a>
## Verification

[Canonical-envelope tests](../../packages/core/session-store/tests/canonical-envelopes.spec.ts) cover source metadata validation. [JSONL admission tests](../../packages/session/session-persistence-jsonl/tests/system-rebuild-admission.spec.ts) verify plain and compressed native read/write, released V4 relationship checks, interrupted cleanup prefixes, and rejection of system replacements outside an open step. These focused suites pass locally.

<a id="dev-note"></a>
## Dev Note

None.
