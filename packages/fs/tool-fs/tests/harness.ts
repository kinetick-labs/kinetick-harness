import { Context } from '@deepseek-ai/cordis'
import WorkingDirectory from '@kinetick-labs/kh-working-directory'
import type { Agent } from '@kinetick-labs/kh-agent'
import AgentLoop from '@kinetick-labs/kh-agent-loop'
import { mountAgentLoopTestDependencies } from '@kinetick-labs/kh-agent-loop-testkit'
import LocalFileSystem from '@kinetick-labs/kh-fs-local'
import * as FsPolicy from '@kinetick-labs/kh-fs-observation-policy'
import * as ToolFs from '@kinetick-labs/kh-tool-fs'
import * as LlmDeepSeek from '@kinetick-labs/kh-llm-deepseek-api-key'
import KinetickAuth from '@kinetick-labs/kh-deepseek-auth'

/**
 * Build the real fs-tool stack for with-key e2e tests. Agents have no session
 * cwd, so `fsCwd` is their workspace; `persona` configures the deployment prompt.
 * This helper lives outside the e2e glob so imports do not register tests.
 */
export async function fsHarness(fsCwd: string, persona = ''): Promise<Context> {
  const ctx = new Context()
  await mountAgentLoopTestDependencies(ctx, { systemPrompt: { personaPrefix: persona } })
  await ctx.plugin(AgentLoop, { agents: [] })
  await ctx.plugin(KinetickAuth)
  await ctx.plugin(LlmDeepSeek)
  await ctx.plugin(LocalFileSystem, { cwd: fsCwd })
  await ctx.plugin(WorkingDirectory, { defaultDirectory: fsCwd })
  await ctx.plugin(FsPolicy)
  await ctx.plugin(ToolFs)
  return ctx
}

export function waitForIdle(ctx: Context, agent: Agent): Promise<void> {
  return new Promise((resolve) => {
    const dispose = ctx.on('agent/status', ({ agent: subject, status }) => {
      if (subject === agent && status === 'idle') {
        dispose()
        resolve()
      }
    })
  })
}
