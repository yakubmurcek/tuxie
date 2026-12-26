import { describe, expect, it } from 'vitest'
import { BANK } from './items/bank'
import { loadScreen, saveScreen, type Screen } from './session'

const store = () => {
  const m = new Map<string, string>()
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
}
const HOUR = 60 * 60 * 1000
const at = (index: number): Screen => ({ name: 'round', theme: null, items: BANK.slice(0, 5), index, results: Array(index).fill(true) })

/** A closed tab loses sessionStorage; only the device's storage is left. */
const reopen = (screen: Screen, later = HOUR) => {
  const device = store()
  saveScreen(at(1), store(), device, 0)
  saveScreen(screen, store(), device, 0)
  return loadScreen(BANK, store(), device, later)
}

describe('a tab closed in the middle of a round', () => {
  it('opens on the same sentence again', () => expect(reopen(at(2))).toEqual(at(2)))
  it('starts fresh a day later', () => expect(reopen(at(2), 25 * HOUR)).toEqual({ name: 'home' }))
  it('starts fresh after a finished round', () =>
    expect(reopen({ name: 'summary', items: BANK.slice(0, 5), results: Array(5).fill(true) })).toEqual({ name: 'home' }))
  it('starts fresh when a new round had only just begun', () => expect(reopen(at(0))).toEqual({ name: 'home' }))
  it("an open tab's own spot wins", () => {
    const [tab, device] = [store(), store()]
    saveScreen(at(1), tab, device, 0)
    saveScreen(at(3), store(), device, 0)
    expect(loadScreen(BANK, tab, device, HOUR)).toEqual(at(1))
  })
})
