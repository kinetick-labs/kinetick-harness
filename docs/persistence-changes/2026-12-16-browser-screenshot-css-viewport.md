---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-16-browser-screenshot-css-viewport


## Summary

An image reference can specify its logical width and height in `coordinateSpace`. When the preview size differs, `requestImageHandleText()` includes a per-axis conversion from preview pixels to logical coordinates.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-16-browser-screenshot-css-viewport
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-12-24-latest-reminder-source"
    after: "1cffcb6c7887302d216fc2438fdf7b0f9969923a755c99150012b343a5a5eb77"
    decision: same-version
  - root: "event:assistant/attempt"
    previous: "2026-12-23-max-tokens-lowered-cap"
    after: "8818a3d40c20e1d123582c547fe0c0bef7e4349e7d2f6e3dbf7149f41f512b0f"
    decision: same-version
  - root: "event:assistant/message"
    previous: "2026-12-23-max-tokens-lowered-cap"
    after: "18625e3cd4475132cd9b1097e676ca54f5398c27c889be68513dcf20089044bf"
    decision: same-version
  - root: "event:compaction/summary"
    previous: "2026-12-13-compaction-summary-request-omissions"
    after: "6c731580d17a6c812a3499902360674f5d7af075ab733e69f2e986502c6466dc"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-12-24-latest-reminder-source"
    after: "e645fcc087a8375c8809752754f05517cb1633127035813ba65032295ce007ab"
    decision: same-version
  - root: "event:session-log-deepseek/delivery-accepted"
    previous: "2026-09-11-initial"
    after: null
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-12-24-latest-reminder-source"
    after: "a947ab67366f0d25607bc8aa8ac95b832bd060a0418f273321f09081f34b5099"
    decision: same-version
  - root: "event:system/message"
    previous: "2026-10-21-system-section-admissions"
    after: "c7b278db432a6e4153905954a2b97fa8191dced3e9c9127a1f9cdb8125193810"
    decision: same-version
  - root: "event:team/message/queued"
    previous: "2026-09-16-session-format-v4"
    after: "29551a3b0540d70e9d3ec68f565861b6464305e646feee1818f4b3d73b44f8ae"
    decision: same-version
  - root: "event:tool/ptc-dispatch"
    previous: "2026-10-05-ptc-operation-metadata"
    after: "14ec7a2d2384331b05d81058f11d5e37d9feded0cb31e3ae324186755a7265df"
    decision: same-version
  - root: "event:tool/result"
    previous: "2026-09-16-session-format-v4"
    after: "f63d23f0f6fa5326b300b393be57285dd4a70dbc42c0d2f107750df0374115b7"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-12-24-latest-reminder-source"
    after: "6fa49d06582fc25a15139357992bda76c7f7d56e8506f27ce938aeef14680edb"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Older readers can ignore the optional `coordinateSpace` field and display the same image. New readers omit the conversion notice for references without this field. Image identity and stored bytes are unchanged. The retired telemetry event is absent from the current event map and generated catalog; historical migration packages retain their existing compatibility handling.

<a id="verification"></a>
## Verification

LLM tests cover smaller, larger and equal-size previews, absent dimensions and two references to the same bytes.

<a id="dev-note"></a>
## Dev Note

None.
