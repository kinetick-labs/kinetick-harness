---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-10-05-working-directory-attribution


## Summary

Adds producer-owned working-directory notice attribution.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-10-05-working-directory-attribution
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-09-21-user-question-reply"
    after: "31a7f9b3121886aed2580abe6e47d120dd6d45ec13bd1b7f5dfa07c506eb6164"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-09-21-user-question-reply"
    after: "c8e1549fe0725842a07278ecb45ae015b2a67c4d3745da487c7c060c3ff7855a"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-09-21-user-question-reply"
    after: "7140407eceec7f95a90252e9abd01bd5ceec66e73da5d314743328a666115ef7"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-09-21-user-question-reply"
    after: "dccac2464e62802affaa9e309549f9e2b9d04ed2bab57ed01be507044383b663"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing records remain valid. The additive working-directory source kind is attribution only; the declared source policy preserves unknown attribution without interpreting it. The Session format remains unchanged.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/session/working-directory/tests packages/shell/tool-bash/tests/tools.spec.ts packages/shell/tool-pwsh/tests/tools.spec.ts packages/subagent/subagent/tests/schedule-tools.spec.ts: 5 files and 207 tests passed.

<a id="dev-note"></a>
## Dev Note

None.
