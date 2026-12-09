/** Linux packaging concurrency. */

/**
 * Validate the Linux worker limit without accessing signing hardware.
 * @param environment Loaded packaging settings and inherited build environment.
 * @returns Worker limit defaulting to four.
 */
export function resolveLinuxPackageSettings(environment: NodeJS.ProcessEnv): { packConcurrency: number }
