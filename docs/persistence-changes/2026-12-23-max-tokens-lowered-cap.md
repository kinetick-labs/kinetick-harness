---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-12-23-max-tokens-lowered-cap


## Summary

Adds an optional `maxTokens` to the `max-tokens` finish reason on the `finish` stream chunk embedded in `assistant/message` and `assistant/attempt`: the output cap the adapter received when `LlmRuntime` lowered it below the request's cap to fit the context window.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-12-23-max-tokens-lowered-cap
baseline: false
changes:
  - root: "event:assistant/attempt"
    previous: "2026-12-21-response-identifiers"
    after: "83f56c831ff284e3874fbca99b3647da3d575a608d6bb55d39ee189eabcceef7"
    decision: same-version
  - root: "event:assistant/message"
    previous: "2026-12-21-response-identifiers"
    after: "bac4275f8613c7e310ebf26afbced2474376b28249be0a4b1d15f4340c487c96"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

Existing records remain valid. An absent value means the adapter received the request's own cap, or the version that wrote the record did not report lowered caps. No reader of the log derives behavior from the field: request assembly, replay, recovery, and projections do not read it, and `kh-compaction-basic` reads it only from the live `agent/request-finish` payload of the attempt that just finished. Older readers keep it as opaque data: `expandAssistantStream` returns the chunk of a raw `chunk` record unchanged, and the agent loop and the compaction summarizer read only `kind` from a `max-tokens` reason.

<a id="verification"></a>
## Verification

pnpm exec vitest run packages/llm/llm/tests/output-cap.spec.ts packages/llm/llm/tests/assistant-stream.spec.ts packages/compaction/compaction-basic/tests/compaction-loop-repro.spec.ts: 67 tests passed. They include a reply cut at a lowered cap whose finish reason carries that cap, a reply cut at the request's own cap whose reason carries none, and an agent turn whose logged `assistant/attempt` keeps the lowered cap. pnpm run test:snapshot snapshots/session/headless.snapshot.ts -t 'compaction-reply-cut': 1 test passed; the JSONL log of the replayed session contains the `assistant/attempt` whose finish reason carries the lowered cap.

<a id="dev-note"></a>
## Dev Note

None.
