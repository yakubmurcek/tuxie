import type { Item, PatternId } from './items/types'
import { playableThemes, themeOf, type Theme } from './themes'

/** How a learner is doing on one grammar pattern. Kept on the device only. */
export interface PatternStat {
  tries: number
  right: number
  /** 0 = weak … 4 = solid. Up one on a clean answer, down two on a miss. */
  level: number
  /** Round number when this pattern was last practised. */
  lastRound: number
}

export interface Progress {
  rounds: number
  seen: string[]
  patterns: Partial<Record<PatternId, PatternStat>>
  /** ISO dates (yyyy-mm-dd) with at least one finished round, for the weekly goal. */
  days: string[]
  /** When the first round was finished (ms since 1970), so a round just after midnight isn't a comeback. */
  firstDoneAt?: number
}

const KEY = 'tuxie.progress.v1'
export const MAX_LEVEL = 4

export const emptyProgress = (): Progress => ({ rounds: 0, seen: [], patterns: {}, days: [] })

export function loadProgress(storage: Pick<Storage, 'getItem'> = localStorage): Progress {
  try {
    const raw = storage.getItem(KEY)
    return raw ? { ...emptyProgress(), ...(JSON.parse(raw) as Progress) } : emptyProgress()
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(p: Progress, storage: Pick<Storage, 'setItem'> = localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(p))
  } catch {
    // Private mode or full storage: the round still works, progress just isn't kept.
  }
}

/** Record one answer. `ok` = found and fixed the mistake (or rightly said "looks good"). */
export function recordAnswer(p: Progress, item: Item, ok: boolean): Progress {
  const s = p.patterns[item.pattern] ?? { tries: 0, right: 0, level: 0, lastRound: 0 }
  const next: PatternStat = {
    tries: s.tries + 1,
    right: s.right + (ok ? 1 : 0),
    level: ok ? Math.min(MAX_LEVEL, s.level + 1) : Math.max(0, s.level - 2),
    lastRound: p.rounds + 1,
  }
  return {
    ...p,
    seen: p.seen.includes(item.id) ? p.seen : [...p.seen, item.id],
    patterns: { ...p.patterns, [item.pattern]: next },
  }
}

/** The player's own calendar date (yyyy-mm-dd, local time), so a round at 00:30 in Prague counts for that day. */
export function localDay(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** A comeback needs a real gap, not one sitting across midnight. */
export const COMEBACK_GAP_MS = 8 * 60 * 60 * 1000

/**
 * True at most once per device: the finished round that adds the player's second day, at least
 * 8 hours after their first round. This is the success target's count.
 */
export const isComeback = (before: Progress, after: Progress, now = Date.now()) =>
  before.days.length === 1 && after.days.length === 2 && now - (before.firstDoneAt ?? 0) >= COMEBACK_GAP_MS

export function finishRound(p: Progress, today = new Date()): Progress {
  const day = localDay(today)
  return { ...p, firstDoneAt: p.firstDoneAt ?? today.getTime(), rounds: p.rounds + 1, days: p.days.includes(day) ? p.days : [...p.days, day].slice(-60) }
}

/** Days with a finished round in the 7 days ending today (the "4 of 7 days" weekly goal). */
export function daysThisWeek(p: Progress, today = new Date()): number {
  const from = new Date(today)
  from.setDate(from.getDate() - 6)
  const start = localDay(from)
  return p.days.filter((d) => d >= start).length
}

/**
 * Pick the next round: `size` items, one of them a clean sentence, the rest mistakes.
 * Weak and long-unpractised patterns come first; unseen sentences before seen ones.
 * `rand` is injectable so tests are repeatable.
 */
export function pickRound(bank: Item[], p: Progress, size = 5, rand = Math.random): Item[] {
  const seen = new Set(p.seen)
  const need = (pattern: PatternId) => {
    const s = p.patterns[pattern]
    if (!s) return 10 // never tried: high priority
    return MAX_LEVEL - s.level + Math.min(5, p.rounds + 1 - s.lastRound) * 0.5
  }
  const score = (i: Item) => need(i.pattern) * 2 + (seen.has(i.id) ? 0 : 6) + rand() * 3

  const byScore = (items: Item[]) =>
    items.map((i) => ({ i, s: score(i) })).sort((a, b) => b.s - a.s).map((x) => x.i)

  const errors = byScore(bank.filter((i) => i.kind === 'error'))
  const cleans = byScore(bank.filter((i) => i.kind === 'clean'))

  // At most two items from one pattern per round, so a round mixes rules.
  const picked: Item[] = []
  const perPattern = new Map<PatternId, number>()
  for (const item of errors) {
    if (picked.length >= size - 1) break
    const n = perPattern.get(item.pattern) ?? 0
    if (n >= 2) continue
    perPattern.set(item.pattern, n + 1)
    picked.push(item)
  }
  if (cleans[0]) picked.push(cleans[0])

  // Shuffle so the clean sentence is not always last.
  for (let k = picked.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1))
    ;[picked[k], picked[j]] = [picked[j], picked[k]]
  }
  return picked
}

export const PATTERN_NAMES: Record<PatternId, string> = {
  sva: 'He/she/it + verb',
  'past-vs-perfect': 'Past vs present perfect',
  preposition: 'Prepositions',
  article: 'A / an / the',
  'verb-pattern': '-ing or to',
  countable: 'Much, many, advice',
  'question-order': 'Question order',
  comparative: 'Bigger, more, than',
}

/** The next round stays in one scene of life; scenes take turns, round by round. */
export function pickThemedRound(bank: Item[], p: Progress, rand = Math.random): { theme: Theme | null; items: Item[] } {
  const themes = playableThemes(bank)
  if (!themes.length) return { theme: null, items: pickRound(bank, p, 5, rand) }
  const theme = themes[p.rounds % themes.length]
  return { theme, items: pickRound(bank.filter((i) => themeOf(i.context) === theme.id), p, 5, rand) }
}

/** How one pattern shows on the blind-spot map: share right, a colour and a short label. */
export function spotOf(s: PatternStat | undefined): { rate: number | null; tone: 'none' | 'bad' | 'mid' | 'good'; label: string } {
  if (!s || s.tries === 0) return { rate: null, tone: 'none', label: 'not tried' }
  const rate = s.right / s.tries
  const tone = rate >= 0.8 ? 'good' : rate >= 0.5 ? 'mid' : 'bad'
  return { rate, tone, label: `${s.right} of ${s.tries} right` }
}
