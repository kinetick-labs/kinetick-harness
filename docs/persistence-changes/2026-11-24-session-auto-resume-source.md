---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-24-session-auto-resume-source


## Summary

Adds the `session-auto-resume` message source kind, which the optional Session auto-resume bundle writes on the continuation `user/message` it sends to a Session a Host restart interrupted.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-11-24-session-auto-resume-source
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-24-todo-reminder-source"
    after: "2354deb840fd134b381c3cac2d7f8799f688ced2ddd6dfa808337fb5d18479fc"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "80e54d1e655bcd7b3061522cf751835216d3391c3b6c50b06da7c78b6b24b659"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-todo-reminder-source"
    after: "b82820577132014865456a20e0db00dd1661fc824acb9c4bb9e2ee57dca05ecb"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "06376afb14a8897cab2cca56a01a1d39bd916fd5729806f7be50b7d25c735ef5"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing records remain valid; no existing variant changes. MessageSource is merge-extensible and every reader falls through an unknown kind: model request reconstruction keeps the message as user input, and the Web Chat shows it as a generic Turn-trigger row titled “Execution requested”. An older reader therefore interprets a newer log safely, and a newer reader reads every older log unchanged.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/experimental/session-auto-resume: the Loader composition test resumes an interrupted Session through the production agent loop, and the model request carries the continuation message with source kind session-auto-resume.

<a id="dev-note"></a>
## Dev Note

None.
