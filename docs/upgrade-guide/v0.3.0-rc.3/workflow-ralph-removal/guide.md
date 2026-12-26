---
kind: upgrade-guide
description: "KH removes the workflow and Ralph tools, their engine, and the experimental Ralph bundle."
---

# Workflow and Ralph tool removal


## Change

KH no longer provides the `workflow` tool for JavaScript orchestration or the `ralph` tool for repeated fresh-agent rounds. Opening a profile removes the retired `@kinetick-labs/kh-experimental-ralph-bundle` from its selected bundles. Existing Sessions still open and show the original tool calls and results. The dedicated workflow run card is gone.

## Migration

1. Remove any explicit dependency on the Ralph bundle. Remove entries for `@kinetick-labs/kh-workflow-ptc`, `@kinetick-labs/kh-tool-workflow`, `@kinetick-labs/kh-client-ui-workflow-run`, and `@kinetick-labs/kh-tool-ralph` from custom `cordis.patch.yml` files, bundle patches, and preset plugin lists. Remove overrides of those rows and any `workflowEngine` isolation or injection used solely by them.
2. Remove `workflow` and `ralph` from the system prompt plugin’s `config.toolOrder`. In custom plugins, replace calls to `getSectionOrder('TOOL_WORKFLOW')` or `getSectionOrder('TOOL_RALPH')` with the order appropriate to the replacement section.
3. Update skills and prompts that request `workflow` or `ralph`. Use the [subagent tools](../../../../packages/subagent/tool-subagent/README.md) to delegate individual tasks. Plugins that imported `@kinetick-labs/kh-workflow` or called `ctx.workflowEngine.start()` can own their orchestration and [start subagent activations](../../../subsystems/subagent.md) with `delivery: 'caller'` to await each result.
4. Start a new Session with the affected profile and preset. Confirm that the tool list omits `workflow` and `ralph`, and that any delegated task uses the intended subagent provider.
