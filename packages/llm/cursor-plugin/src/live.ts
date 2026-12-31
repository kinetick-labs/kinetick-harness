import type { Config } from './config.ts'

type VolatileLike<T> = T | { get(): T }

/** Plugin configuration whose fields may be plain values or live getters. */
export type LiveConfig = {
  [K in keyof Config]: VolatileLike<Config[K]>
}

/**
 * Read a plain config value or the current value of a live getter.
 * @param value - plain value or `{ get() }` holder.
 * @returns the current value.
 */
export function readLive<T>(value: VolatileLike<T>): T {
  if (value && typeof value === 'object' && 'get' in value && typeof value.get === 'function') {
    return value.get()
  }
  return value as T
}

/**
 * Copy the current values of a live or plain plugin configuration.
 * @param config - configuration to snapshot.
 * @returns a plain configuration object.
 */
export function snapshotConfig(config: LiveConfig | Config): Config {
  return {
    runtime: readLive(config.runtime),
    useMcp: readLive(config.useMcp),
    provider: readLive(config.provider),
    providerId: readLive(config.providerId),
    apiKeyEnv: readLive(config.apiKeyEnv),
    model: readLive(config.model),
    contextWindow: readLive(config.contextWindow),
    modelsMaxAgeMs: readLive(config.modelsMaxAgeMs),
    cwd: readLive(config.cwd),
    allowCwdOutsideWorkspace: readLive(config.allowCwdOutsideWorkspace),
    sandbox: readLive(config.sandbox),
    waitForResult: readLive(config.waitForResult),
    timeoutMs: readLive(config.timeoutMs),
    cloudRepository: readLive(config.cloudRepository),
    cloudStartingRef: readLive(config.cloudStartingRef),
    autoCreatePr: readLive(config.autoCreatePr),
    mcpTransport: readLive(config.mcpTransport),
    mcpCommand: readLive(config.mcpCommand),
    mcpArgs: readLive(config.mcpArgs),
    mcpUrl: readLive(config.mcpUrl),
    mcpHeaders: readLive(config.mcpHeaders),
    mcpRuntime: readLive(config.mcpRuntime),
  }
}
