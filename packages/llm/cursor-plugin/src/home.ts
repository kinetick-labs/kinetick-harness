import { join } from 'node:path'
import { resolveKhHome } from '@kinetick-labs/kh-home-paths'

export function resolvePluginHome(env: NodeJS.ProcessEnv = process.env): string {
  return resolveKhHome(undefined, env)
}

export function pluginStateDir(env: NodeJS.ProcessEnv = process.env): string {
  return join(resolvePluginHome(env), 'state', 'kh-cursor-plugin')
}

export function pluginConfigPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(pluginStateDir(env), 'config.json')
}

export function sessionSettingsPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(pluginStateDir(env), 'sessions.json')
}

export function credentialsPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(resolvePluginHome(env), '.credentials.yaml')
}
