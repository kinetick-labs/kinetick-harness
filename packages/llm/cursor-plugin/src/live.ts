import type { Config } from './config.ts'

type VolatileLike<T> = T | { get(): T }

export type LiveConfig = {
  [K in keyof Config]: VolatileLike<Config[K]>
}

export function readLive<T>(value: VolatileLike<T>): T {
  if (value && typeof value === 'object' && 'get' in value && typeof value.get === 'function') {
    return value.get()
  }
  return value as T
}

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
