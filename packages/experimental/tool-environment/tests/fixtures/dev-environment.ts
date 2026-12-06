/**
 * The local environment provider as a fixture plugin. A profile row finds a bare package name only through the kh
 * installation's dependency graph, which reaches `kh-environment` and `kh-tool-environment` through the Environment
 * bundle but not `kh-environment-local`; this file imports it from this package's development dependencies.
 */
export * from '@kinetick-labs/kh-environment-local'
