#!/usr/bin/env node
import { stdin } from 'node:process'
import { clearStoredCredential, credentialConfigured, writeStoredCredential } from './credentials-file.ts'
import { credentialsPath, pluginConfigPath, resolvePluginHome } from './home.ts'
import { parseMcpSwitch, SessionSettingsStore } from './session-settings.ts'

const HELP = `kh-cursor-plugin — configure the Cursor Harness plugin

Usage:
  kh-cursor-plugin key status
  kh-cursor-plugin key set              read the key from stdin
  kh-cursor-plugin key clear
  kh-cursor-plugin config show
  kh-cursor-plugin config set useMcp on|off
  kh-cursor-plugin config set model <id>
  kh-cursor-plugin mcp status [--session <id>]
  kh-cursor-plugin mcp on|off|default [--session <id>]

The API key is stored in the Harness credentials file and is never printed.
A session switch changes only that session. Without --session, mcp on|off sets the plugin default.
`

async function main(argv: string[]): Promise<void> {
  const [group, action, ...rest] = argv
  if (!group || group === '--help' || group === '-h') {
    process.stdout.write(HELP)
    return
  }

  if (group === 'key') {
    await runKey(action)
    return
  }
  if (group === 'config') {
    runConfig(action, rest)
    return
  }
  if (group === 'mcp') {
    runMcp(action, rest)
    return
  }
  throw new Error(`Unknown command ${group}. Run kh-cursor-plugin --help.`)
}

async function runKey(action: string | undefined): Promise<void> {
  const ref = 'CURSOR_API_KEY'
  if (action === 'status' || !action) {
    const status = credentialConfigured(ref)
    process.stdout.write(status.configured
      ? `Cursor API key is configured from the ${status.source === 'file' ? 'credentials file' : 'environment'}.\n`
      : 'Cursor API key is not configured.\n')
    process.stdout.write(`Credentials file: ${credentialsPath()}\n`)
    return
  }
  if (action === 'set') {
    const value = await readStdin()
    writeStoredCredential(ref, value)
    process.stdout.write('Cursor API key saved to the Harness credentials file.\n')
    return
  }
  if (action === 'clear') {
    clearStoredCredential(ref)
    process.stdout.write('Cursor API key removed from the Harness credentials file.\n')
    return
  }
  throw new Error('Use kh-cursor-plugin key status|set|clear.')
}

function runConfig(action: string | undefined, rest: string[]): void {
  const settings = new SessionSettingsStore()
  if (action === 'show' || !action) {
    const useMcp = settings.defaultUseMcp(false)
    const model = settings.defaultModel('composer-2.5')
    process.stdout.write(`KH home: ${resolvePluginHome()}\n`)
    process.stdout.write(`Config file: ${pluginConfigPath()}\n`)
    process.stdout.write(`useMcp: ${useMcp ? 'on' : 'off'}\n`)
    process.stdout.write(`model: ${model}\n`)
    return
  }
  if (action === 'set') {
    const [field, value] = rest
    if (field === 'useMcp') {
      const mode = parseMcpSwitch(value)
      if (mode !== 'on' && mode !== 'off') throw new Error('useMcp must be on or off.')
      settings.setDefault({ useMcp: mode === 'on' })
      process.stdout.write(`Default MCP is now ${mode}.\n`)
      return
    }
    if (field === 'model') {
      if (!value?.trim()) throw new Error('model needs a Cursor model id.')
      settings.setDefault({ model: value.trim() })
      process.stdout.write(`Default model is now ${value.trim()}.\n`)
      return
    }
    throw new Error('Use kh-cursor-plugin config set useMcp on|off or config set model <id>.')
  }
  throw new Error('Use kh-cursor-plugin config show|set.')
}

function runMcp(action: string | undefined, rest: string[]): void {
  const settings = new SessionSettingsStore()
  const sessionId = sessionFlag(rest)
  if (action === 'status' || !action) {
    const fallback = settings.defaultUseMcp(false)
    if (sessionId) {
      const override = settings.sessionOverride(sessionId)
      const enabled = settings.sessionUseMcp(sessionId, fallback)
      process.stdout.write(`session ${sessionId}: MCP ${enabled ? 'on' : 'off'}${override === undefined ? ' (plugin default)' : ''}\n`)
      return
    }
    process.stdout.write(`plugin default: MCP ${fallback ? 'on' : 'off'}\n`)
    return
  }
  const mode = parseMcpSwitch(action)
  if (!mode) throw new Error('Use kh-cursor-plugin mcp on|off|default|status.')
  if (sessionId) {
    settings.setSessionMcp(sessionId, mode)
    const enabled = settings.sessionUseMcp(sessionId, settings.defaultUseMcp(false))
    process.stdout.write(`session ${sessionId}: MCP ${enabled ? 'on' : 'off'}${mode === 'default' ? ' (plugin default)' : ''}\n`)
    return
  }
  if (mode === 'default') {
    throw new Error('mcp default needs --session <id>. Use config set useMcp on|off for the plugin default.')
  }
  settings.setDefault({ useMcp: mode === 'on' })
  process.stdout.write(`Default MCP is now ${mode}.\n`)
}

function sessionFlag(args: string[]): string | undefined {
  const index = args.indexOf('--session')
  if (index < 0) return undefined
  const value = args[index + 1]?.trim()
  if (!value) throw new Error('--session needs a session id.')
  return value
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of stdin as AsyncIterable<Uint8Array | string>) chunks.push(Buffer.from(chunk))
  return Buffer.concat(chunks).toString('utf8')
}

main(process.argv.slice(2)).catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(1)
})
