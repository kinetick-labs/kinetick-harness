/**
 * The local execution-host provider as a fixture plugin. A profile row finds a bare package name only through the kh
 * installation's dependency graph, which reaches `kh-exec-host` and `kh-exec-host-policy` through the Execution Host
 * bundle but not `kh-exec-host-local`; this file imports it from this package's development dependencies.
 */
export * from '@kinetick-labs/kh-exec-host-local'
