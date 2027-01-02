import type { Item } from './items/types'
import { BANK } from './items/bank'
import { emptyProgress, loadProgress, localDay, saveProgress, type Progress } from './progress'

/**
 * A player who starts in Facebook's or Instagram's browser comes back from a calendar reminder in Safari or Chrome,
 * which has none of their progress. So the reminder's link carries the little that tomorrow needs: when they started,
 * how many days they practised, and the sentences behind their missed rules.
 * Format: <first round, seconds>.<days>.<how many of the ids are misses>.<id>.<id>…
 */
const MAX_MISSED = 8
const MAX_SEEN = 10

export function packPlace(p: Progress): string | undefined {
  if (!p.firstDoneAt || !p.days.length) return undefined
  const missed = Object.entries(p.missed ?? {}).sort((a, b) => a[1] - b[1]).map(([id]) => id).slice(0, MAX_MISSED)
  const seen = p.seen.filter((id) => !missed.includes(id)).slice(-MAX_SEEN)
  return [Math.floor(p.firstDoneAt / 1000), p.days.length, missed.length, ...missed, ...seen].join('.')
}

/** Null for anything that isn't a place packed above. Sentences that no longer exist are left out. */
export function unpackPlace(packed: string, bank: Item[], now = new Date()): Progress | null {
  const m = /^(\d{1,11})\.(\d{1,2})\.(\d)((?:\.[a-z0-9-]+)*)$/.exec(packed)
  if (!m) return null
  const firstDoneAt = Number(m[1]) * 1000
  if (firstDoneAt > now.getTime() || Number(m[2]) < 1) return null
  const ids = m[4].split('.').slice(1)
  const known = (id: string) => bank.some((i) => i.id === id)
  // Which days they were isn't carried, only how many: the count decides the next tip and what is a comeback.
  const days = Array.from({ length: Number(m[2]) }, (_, n) => {
    const d = new Date(firstDoneAt)
    d.setDate(d.getDate() + n)
    return localDay(d)
  }).filter((d) => d <= localDay(now))
  const missed = Object.fromEntries(ids.slice(0, Number(m[3])).filter(known).map((id) => [id, 1]))
  return { ...emptyProgress(), rounds: 1, firstDoneAt, days, missed, seen: ids.filter(known) }
}

/** At startup: take the place from the address into an empty browser. Progress already here always wins. */
export function carryOver() {
  const packed = /^#back=(.*)$/.exec(location.hash)?.[1]
  if (packed === undefined) return
  history.replaceState(null, '', location.pathname + location.search)
  const here = loadProgress()
  const place = here.rounds === 0 && !here.seen.length ? unpackPlace(packed, BANK) : null
  if (place) saveProgress({ ...place, examDate: here.examDate })
}
