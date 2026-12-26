import { readFileSync } from 'node:fs'
import yaml from 'js-yaml'
import { expect, it } from 'vitest'

interface Step {
  name?: string
  uses?: string
  if?: string
  run?: string
  with?: Record<string, unknown>
}

const workflow = yaml.load(readFileSync(new URL('../.github/workflows/linux-package.yml', import.meta.url), 'utf8')) as {
  on: {
    pull_request: { paths: string[] }
    workflow_dispatch: unknown
    push: { tags: string[] }
  }
  permissions: Record<string, string>
  jobs: Record<string, { 'runs-on': string; permissions?: Record<string, string>; steps: Step[] }>
}

it('builds the unsigned Linux AppImage on a GitHub-hosted runner for packaging pull requests, manual runs, and release tags', () => {
  expect(Object.keys(workflow.on)).toEqual(['pull_request', 'workflow_dispatch', 'push'])
  expect(workflow.on.pull_request.paths).toContain('apps/desktop/**')
  expect(workflow.on.push.tags).toEqual(['kh-v*'])
  expect(workflow.permissions).toEqual({ contents: 'read' })
  expect(Object.keys(workflow.jobs)).toEqual(['appimage'])
  const job = workflow.jobs.appimage!
  expect(job['runs-on']).toBe('ubuntu-24.04')
  // Only a tagged run attaches the AppImage to its release, so only the job needs write access.
  expect(job.permissions).toEqual({ contents: 'write' })
  expect(job.steps.find(step => step.name === 'Build AppImage')?.run)
    .toBe('pnpm --dir apps/desktop run package:linux:x64:local')
})

it('verifies exactly one AppImage and uploads it before attaching it to a tagged release', () => {
  const steps = workflow.jobs.appimage!.steps
  const verify = steps.findIndex(step => step.name === 'Verify the packaged artifact')
  const upload = steps.findIndex(step => step.uses?.startsWith('actions/upload-artifact@'))
  const attach = steps.findIndex(step => step.name === 'Attach the AppImage to the tagged release')
  expect(verify).toBeGreaterThan(-1)
  expect(upload).toBeGreaterThan(verify)
  expect(attach).toBeGreaterThan(upload)
  expect(steps[verify]!.run).toContain('unsigned-artifacts/*.AppImage')
  expect(steps[verify]!.run).toContain('${#artifacts[@]} != 1')
  expect(steps[upload]!.with).toMatchObject({
    name: '${{ steps.artifact.outputs.name }}',
    path: '${{ steps.artifact.outputs.path }}',
    'if-no-files-found': 'error',
  })
  expect(steps[attach]!.if).toBe("startsWith(github.ref, 'refs/tags/kh-v')")
})
