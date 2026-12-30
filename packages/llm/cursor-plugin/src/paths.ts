import { realpathSync, statSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import { CursorAgentsError } from './errors.ts'

export function resolveWorkspaceRoot(cwd: string | undefined): string {
  const root = resolve(cwd && cwd.trim() ? cwd : process.cwd())
  assertDirectory(root, 'workspace')
  return realpathSync(root)
}

export function resolveAgentCwd(
  requested: string | undefined,
  workspaceRoot: string,
  allowOutsideWorkspace: boolean,
): string {
  const target = resolve(requested && requested.trim() ? requested : workspaceRoot)
  assertDirectory(target, 'cwd')
  const realTarget = realpathSync(target)
  if (allowOutsideWorkspace) return realTarget

  const rel = relative(workspaceRoot, realTarget)
  if (rel.startsWith('..') || isAbsolute(rel)) {
    throw new CursorAgentsError(
      'CWD_OUTSIDE_WORKSPACE',
      `cwd must stay inside the configured workspace (${workspaceRoot}).`,
    )
  }
  return realTarget
}

export function assertRepositoryUrl(url: string): string {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new CursorAgentsError('INVALID_REPOSITORY', 'repository must be an https URL.')
  }
  if (parsed.protocol !== 'https:') {
    throw new CursorAgentsError('INVALID_REPOSITORY', 'repository must be an https URL.')
  }
  if (parsed.username || parsed.password) {
    throw new CursorAgentsError('INVALID_REPOSITORY', 'repository URL must not include credentials.')
  }
  return parsed.toString().replace(/\/$/, '')
}

export function assertMcpHttpUrl(url: string): URL {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    throw new CursorAgentsError('INVALID_MCP_URL', 'mcpUrl must be an http or https URL.')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new CursorAgentsError('INVALID_MCP_URL', 'mcpUrl must be an http or https URL.')
  }
  if (parsed.username || parsed.password) {
    throw new CursorAgentsError('INVALID_MCP_URL', 'mcpUrl must not include credentials.')
  }
  return parsed
}

function assertDirectory(path: string, label: string): void {
  try {
    if (!statSync(path).isDirectory()) {
      throw new CursorAgentsError('INVALID_CWD', `${label} is not a directory: ${path}`)
    }
  } catch (error) {
    if (error instanceof CursorAgentsError) throw error
    throw new CursorAgentsError('INVALID_CWD', `${label} does not exist: ${path}`)
  }
}
