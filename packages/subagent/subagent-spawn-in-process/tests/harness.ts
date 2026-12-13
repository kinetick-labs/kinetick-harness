import { mountWorkingDirectoryFixture } from '../../subagent/tests/working-directory-fixture.ts'
import { join } from 'node:path'
import * as JsonlSessionPersistence from '@kinetick-labs/kh-session-persistence-jsonl'
import { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@kinetick-labs/kh-agent'
import AgentLoop from '@kinetick-labs/kh-agent-loop'
import { mountAgentLoopTestDependencies } from '@kinetick-labs/kh-agent-loop-testkit'
import { LocalBashExecutor } from '@kinetick-labs/kh-bash-local'
import * as BashEnvPlugin from '@kinetick-labs/kh-shell-env'
import LocalSubprocessRuntime from '@kinetick-labs/kh-subprocess-local'
import * as ToolBash from '@kinetick-labs/kh-tool-bash'
import * as LlmKinetick from '@kinetick-labs/kh-llm-deepseek-api-key'
import SubagentRuntime from '@kinetick-labs/kh-subagent'
import * as Spawn from '../src/index.ts'
import KinetickAuth from '@kinetick-labs/kh-deepseek-auth'
import * as ToolSubagent from '@kinetick-labs/kh-tool-subagent'

/**
 * Shared harness for the spawn-backend e2e: the full real stack (Kinetick
 * adapter + real bash tool + the subagent tool bound to the spawn backend), so
 * a real parent agent can delegate to a real in-process child that does real
 * work (writes a file). Lives outside the *.e2e.ts pattern so importing it never
 * re-registers another file's tests.
 */
export async function spawnHarness(workdir: string): Promise<Context> {
  const ctx = new Context()
  // This harness installs only the global default persona, so both parent and
  // spawned children render it. It stays neutral for both roles; the
  // delegation nudge lives in the e2e's user prompt and the subagent tool's
  // own description.
  await mountAgentLoopTestDependencies(ctx, {
    workingDirectory: true,
    systemPrompt: { personaPrefix: 'You are a coding agent. Report only when the requested work is done.' },
  })
  await ctx.plugin(AgentLoop, { agents: [] })
  await ctx.plugin(KinetickAuth)
  await ctx.plugin(LlmKinetick)
  await ctx.plugin(LocalSubprocessRuntime)
  await ctx.plugin(BashEnvPlugin)
  await ctx.plugin(LocalBashExecutor, { cwd: workdir, timeoutMs: 30_000 })
  await ctx.plugin(ToolBash)
  await ctx.plugin(JsonlSessionPersistence, { root: join(workdir, '.sessions') })
  await mountWorkingDirectoryFixture(ctx)
  await ctx.plugin(SubagentRuntime)
  await ctx.plugin(Spawn, { providerName: 'spawn' })
  // The model-facing subagent tool, bound to the spawn backend.
  await ctx.plugin(ToolSubagent, { provider: 'spawn' })
  return ctx
}

export async function waitForIdle(ctx: Context, agent: Agent): Promise<void> {
  do {
    await agent.whenIdle()
  } while (await ctx.subagents.waitForTreeWork(agent))
}
