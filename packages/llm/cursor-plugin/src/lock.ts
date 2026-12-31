/** Serializes work that shares a key. Different keys run in parallel. */
export class KeyedLock {
  private readonly tails = new Map<string, Promise<void>>()

  /**
   * Run one task after earlier tasks with the same key finish.
   * @param key - lock key shared by tasks that must not overlap.
   * @param fn - task to run while the key is held.
   * @returns the task result.
   */
  async run<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const previous = this.tails.get(key) ?? Promise.resolve()
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const current = previous.catch(() => undefined).then(() => gate)
    this.tails.set(key, current)
    await previous.catch(() => undefined)
    try {
      return await fn()
    } finally {
      release()
      if (this.tails.get(key) === current) this.tails.delete(key)
    }
  }
}
