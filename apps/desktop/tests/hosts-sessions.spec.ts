import { describe, expect, it } from 'vitest'
import { HostSessionTable, UnknownHostSessionError, type HostSession } from '../src/hosts/sessions.ts'

const local: HostSession = { hostId: 'local', origin: 'http://127.0.0.1:3080', cookie: 'kh-local=1' }
const spark: HostSession = { hostId: 'spark', origin: 'https://spark.lab.ts.net', cookie: 'kh-spark=2' }

describe('HostSessionTable', () => {
  it('activates the first registered Host and keeps registration order', () => {
    const table = new HostSessionTable()
    expect(table.active()).toBeNull()
    table.register(spark)
    table.register(local)
    expect(table.ids()).toEqual(['spark', 'local'])
    expect(table.active()).toEqual(spark)
    table.activate('local')
    expect(table.active()).toEqual(local)
  })

  it('refuses a non-normalized origin', () => {
    const table = new HostSessionTable()
    expect(() => { table.register({ ...spark, origin: 'https://SPARK.lab.ts.net:443/' }) }).toThrow(TypeError)
    expect(table.ids()).toEqual([])
  })

  it('replaces a session registered twice', () => {
    const table = new HostSessionTable()
    table.register(local)
    table.register({ ...local, cookie: 'kh-local=2' })
    expect(table.ids()).toEqual(['local'])
    expect(table.active()?.cookie).toBe('kh-local=2')
  })

  it('throws on activating an unknown Host', () => {
    const table = new HostSessionTable()
    expect(() => { table.activate('ghost') }).toThrow(UnknownHostSessionError)
    try { table.activate('ghost') } catch (error) {
      expect(error).toMatchObject({ hostId: 'ghost', name: 'UnknownHostSessionError' })
      expect((error as Error).message).toContain('ghost')
    }
  })

  it('clears the active Host when it is removed and ignores unknown ids', () => {
    const table = new HostSessionTable()
    table.register(local)
    table.register(spark)
    table.remove('ghost')
    expect(table.ids()).toEqual(['local', 'spark'])
    table.remove('local')
    expect(table.active()).toBeNull()
    expect(table.find('local')).toBeNull()
    expect(table.find('spark')).toEqual(spark)
  })

  it('gives the cookie only to the exact origin that owns it', () => {
    const table = new HostSessionTable()
    table.register(local)
    table.register(spark)
    expect(table.cookieFor('http://127.0.0.1:3080/api/sessions')).toBe('kh-local=1')
    expect(table.cookieFor('https://spark.lab.ts.net:443/api')).toBe('kh-spark=2')
    expect(table.cookieFor('http://127.0.0.1:9999/api')).toBeNull()
    expect(table.cookieFor('not a url')).toBeNull()
  })

  it('rewrites upgrade headers only for the active Host', () => {
    const table = new HostSessionTable()
    table.register(local)
    table.register(spark)
    expect(table.upgradeHeaders('http://127.0.0.1:3080/events')).toEqual({
      origin: 'http://127.0.0.1:3080', cookie: 'kh-local=1', secFetchSite: 'same-origin',
    })
    expect(table.upgradeHeaders('https://spark.lab.ts.net/events')).toBeNull()
    table.activate('spark')
    expect(table.upgradeHeaders('https://spark.lab.ts.net/events')).toMatchObject({ cookie: 'kh-spark=2' })
    expect(table.upgradeHeaders('http://127.0.0.1:3080/events')).toBeNull()
  })

  it('rewrites nothing when no Host is active', () => {
    const table = new HostSessionTable()
    expect(table.upgradeHeaders('http://127.0.0.1:3080/events')).toBeNull()
    expect(table.cookieFor('http://127.0.0.1:3080/events')).toBeNull()
  })
})
