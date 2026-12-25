---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-10-19-plugin-reference-source


## Summary

Adds a plugin-reference user-message source kind for Host-injected plugin context.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-10-19-plugin-reference-source
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-10-28-im-message-source"
    after: "3f597f2a28d7df87f2683683122f0600e40f7a87a7760f446e5d427cae84b49d"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-10-28-im-message-source"
    after: "2a3061fb8084af486a4542b7012b76aa8e3bc64e4f39b3bbe4bdd72a08fe3035"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-10-28-im-message-source"
    after: "242ff94adec651c19e514e1f7dc12466a2c45eed8acecabe785d8c4269082f68"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-10-28-im-message-source"
    after: "7075edce909dac25fe57c17a76cd960b0f8a7572bdea7e7c03c590edae55552a"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing records remain valid. Message sources are an open map; readers that do not know plugin-reference treat the message by role and content and do not need its metadata. New writers emit it only for the one context message appended after a citing user message, and no existing record changes meaning.

<a id="verification"></a>
## Verification

npx vitest run packages/boot/plugin-manager/tests/plugin-reference.spec.ts: 12 tests passed; npx vitest run packages/client/ui-plugin-manager/tests/plugin-reference.client.spec.tsx: 10 tests passed; pnpm run test:gui: 10799 tests passed; pnpm run typecheck: 5 gates passed.

<a id="dev-note"></a>
## Dev Note

None.
