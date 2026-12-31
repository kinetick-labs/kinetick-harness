import { join } from 'node:path'
import { resolveKhHome } from '@kinetick-labs/kh-home-paths'

/**
 * Harness home directory used by the plugin.
 * @param env - environment to read. Defaults to `process.env`.
 * @returns the home directory path.
 */
export function resolvePluginHome(env: NodeJS.ProcessEnv = process.env): string {
  return resolveKhHome(undefined, env)
}

/**
 * Directory that stores plugin config and session settings.
 * @param env - environment to read. Defaults to `process.env`.
 * @returns the state directory path.
 */
export function pluginStateDir(env: NodeJS.ProcessEnv = process.env): string {
  return join(resolvePluginHome(env), 'state', 'kh-cursor-plugin')
}

/**
 * Path of the saved plugin defaults.
 * @param env - environment to read. Defaults to `process.env`.
 * @returns the config file path.
 */
export function pluginConfigPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(pluginStateDir(env), 'config.json')
}

/**
 * Path of per-session plugin settings.
 * @param env - environment to read. Defaults to `process.env`.
 * @returns the session settings file path.
 */
export function sessionSettingsPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(pluginStateDir(env), 'sessions.json')
}

/**
 * Path of the Harness credentials file.
 * @param env - environment to read. Defaults to `process.env`.
 * @returns the credentials file path.
 */
export function credentialsPath(env: NodeJS.ProcessEnv = process.env): string {
  return join(resolvePluginHome(env), '.credentials.yaml')
}
