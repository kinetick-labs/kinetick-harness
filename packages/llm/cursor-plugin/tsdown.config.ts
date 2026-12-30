import { defineConfig } from 'tsdown'

const entry = (path: string) => ({
  entry: [path],
  outDir: 'lib',
  format: ['esm'] as const,
  platform: 'node' as const,
  target: 'es2024' as const,
  fixedExtension: false,
  dts: false,
  clean: false,
})

/** Build self-contained Host entries so the package needs no private chunks. */
export default defineConfig([
  entry('lib/types/index.js'),
  entry('lib/types/cli.js'),
  entry('lib/types/mcp-server.js'),
])
