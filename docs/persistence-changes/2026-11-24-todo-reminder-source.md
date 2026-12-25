---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-24-todo-reminder-source


## Summary

Adds the todo-reminder message producer kind using snapshot form and bounded reminder text.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-11-24-todo-reminder-source
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-10-19-plugin-reference-source"
    after: "7dd4b6ebce811ddefa880dbaf419d2adacb9621ab4443610fc0325fdb9d49226"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-10-19-plugin-reference-source"
    after: "106567da9fdb07bea9ef6d99d4040ffb722765c732ffb767ffedbe26a562ce73"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-10-19-plugin-reference-source"
    after: "52a47f8bd1c9ca134a787eea4986f83c2970f969f5c485a1985c750b8a8ad269"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-10-19-plugin-reference-source"
    after: "d717aad88d727dc9e8e9bc73d619dd5edb65cb3ed02885fc555de4aa09c03474"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

This remains Session format V4. Current readers retain every existing source kind and event field. Released V4 readers accept nonempty unknown producer kinds in user and developer messages, preserve their snapshot metadata and text, and derive model history normally. The same source objects may occur in queued inbox or title-request messages without altering event discriminators, headers, or existing source meanings.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/session/session-format-v3-to-v4/tests/attribution.spec.ts packages/session/session-format-v3-to-v4/tests/message-sources.spec.ts (12 tests passed); pnpm exec vitest run packages/todo/tool-todo/tests/ (5 files, 48 tests passed, 100% coverage); pnpm exec vitest run --config vitest.snapshot.config.ts -t todo-update-reminder (1 passed).

<a id="dev-note"></a>
## Dev Note

None.
