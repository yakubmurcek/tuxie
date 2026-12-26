import type { Item } from './items/types'
import { TRANSFORMATIONS, type Transformation } from './transform'
import { THEMES, type Theme } from './themes'

/**
 * Where the learner is right now (screen, round, sentence, answer step), kept in sessionStorage
 * so a reload — a manual one or a live update while we change the app — lands on the same spot.
 * An unfinished round or exam set is also kept in localStorage for a day, so a closed tab or in-app browser
 * doesn't throw away the sentences already done.
 */
export type Screen =
  | { name: 'home' }
  | { name: 'round'; theme: Theme | null; items: Item[]; index: number; results: boolean[] }
  | { name: 'summary'; items: Item[]; results: boolean[] }
  | { name: 'exam'; items: Transformation[]; index: number; marks: number[] }

const KEY = 'tuxie.screen.v1'
const OPEN_KEY = 'tuxie.open.v1'
const KEEP_OPEN_MS = 24 * 60 * 60 * 1000

type Stored =
  | { name: 'home' }
  | { name: 'round'; theme: string | null; ids: string[]; index: number; results: boolean[] }
  | { name: 'summary'; ids: string[]; results: boolean[] }
  | { name: 'exam'; ids: string[]; index: number; marks: number[] }

export function saveScreen(s: Screen, storage: Pick<Storage, 'setItem'> = sessionStorage, device: Pick<Storage, 'setItem' | 'removeItem'> = localStorage, now = Date.now()) {
  const stored: Stored =
    s.name === 'home'
      ? s
      : s.name === 'round'
        ? { name: 'round', theme: s.theme?.id ?? null, ids: s.items.map((i) => i.id), index: s.index, results: s.results }
        : s.name === 'exam'
          ? { name: 'exam', ids: s.items.map((i) => i.id), index: s.index, marks: s.marks }
          : { name: 'summary', ids: s.items.map((i) => i.id), results: s.results }
  try {
    storage.setItem(KEY, JSON.stringify(stored))
    const begun = (s.name === 'round' || s.name === 'exam') && s.index > 0 && s.index < s.items.length
    if (begun) device.setItem(OPEN_KEY, JSON.stringify({ at: now, screen: stored }))
    else device.removeItem(OPEN_KEY)
  } catch {
    // Storage off: reloads just start from home.
  }
}

/** The round left open in a tab that is gone, if it is less than a day old. */
function leftOpen(device: Pick<Storage, 'getItem'>, now: number): Stored | null {
  const open = JSON.parse(device.getItem(OPEN_KEY) ?? 'null') as { at: number; screen: Stored } | null
  return open && now - open.at < KEEP_OPEN_MS ? open.screen : null
}

/** The saved spot, or home when nothing is saved or a saved sentence no longer exists. */
export function loadScreen(bank: Item[], storage: Pick<Storage, 'getItem'> = sessionStorage, device: Pick<Storage, 'getItem'> = localStorage, now = Date.now()): Screen {
  try {
    const s = (JSON.parse(storage.getItem(KEY) ?? 'null') as Stored | null) ?? leftOpen(device, now)
    if (!s || s.name === 'home') return { name: 'home' }
    if (s.name === 'exam') {
      const items = s.ids.map((id) => TRANSFORMATIONS.find((t) => t.id === id))
      return items.every((t) => !!t) ? { name: 'exam', items, index: s.index, marks: s.marks } : { name: 'home' }
    }
    const byId = new Map(bank.map((i) => [i.id, i]))
    const items = s.ids.map((id) => byId.get(id))
    if (items.some((i) => !i)) return { name: 'home' }
    if (s.name === 'summary') return { name: 'summary', items: items as Item[], results: s.results }
    if (s.index >= items.length) return { name: 'home' }
    return {
      name: 'round',
      theme: THEMES.find((t) => t.id === s.theme) ?? null,
      items: items as Item[],
      index: s.index,
      results: s.results,
    }
  } catch {
    return { name: 'home' }
  }
}

/** One sentence's answer step, saved per sentence id. */
export function loadStep<T>(itemId: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(`tuxie.step.${itemId}`)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function saveStep(itemId: string, value: unknown) {
  try {
    sessionStorage.setItem(`tuxie.step.${itemId}`, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function clearStep(itemId: string) {
  try {
    sessionStorage.removeItem(`tuxie.step.${itemId}`)
  } catch {
    // ignore
  }
}

/** Forget every half-answered sentence: a newly opened link starts clean. */
export function clearSteps() {
  try {
    for (const key of Object.keys(sessionStorage)) if (key.startsWith('tuxie.step.')) sessionStorage.removeItem(key)
  } catch {
    // ignore
  }
}
