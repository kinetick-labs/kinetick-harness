/** Capture CUA window selections for the isolated SDK scenario. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

/** Plugin name. */
export const name = 'capture-window-target'

/**
 * Write each window-targeted CUA operation to the scenario's JSON file.
 * @param ctx - Loader context providing CUA operation events.
 * @param config - Output path under the scenario's private KH home.
 * @returns after the initial empty selection list is written.
 */
export function apply(ctx, config) {
  mkdirSync(dirname(config.path), { recursive: true })
  writeFileSync(config.path, '{"selections":[]}\n')
  ctx.on('cua/operation-submit', ({ target }) => {
    if (target === undefined || target.windowId === undefined) return
    const selections = JSON.parse(readFileSync(config.path, 'utf8')).selections
    selections.push({ appName: target.appName, windowId: target.windowId })
    writeFileSync(config.path, `${JSON.stringify({ selections }, null, 2)}\n`)
  })
}
