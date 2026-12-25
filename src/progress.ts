import { BANK } from './items/bank'
import type { PointId } from './items/points'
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
  /** Sentences answered, longest ago first. */
  seen: string[]
  patterns: Partial<Record<PatternId, PatternStat>>
  /** ISO dates (yyyy-mm-dd) with at least one finished round, for the weekly goal. */
  days: string[]
  /** When the first round was finished (ms since 1970), so a round just after midnight isn't a comeback. */
  firstDoneAt?: number
  /** Sentences answered wrong and not yet put right: id → the round number of the miss. */
  missed?: Record<string, number>
  /** Rules missed once and later put right: point → the round it was put right in. A new miss removes it. */
  fixed?: Partial<Record<PointId, number>>
  /** The player's exam date (yyyy-mm-dd), if they gave one. Stays on the device. */
  examDate?: string
  /** Part 4 questions already done, and the marks collected on them. */
  exam?: { seen: string[]; marks: number; outOf: number }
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

const byId = new Map(BANK.map((i) => [i.id, i]))

/** The missed sentences that test the same rule as this one, itself included. */
const missesOf = (p: Progress, item: Item) => Object.keys(p.missed ?? {}).filter((id) => id === item.id || byId.get(id)?.point === item.point)

/** Has the player missed this rule before, and was it in this very sentence or in another one? */
export function missedBefore(p: Progress, item: Item): 'same' | 'rule' | null {
  if (p.missed?.[item.id] !== undefined) return 'same'
  return missesOf(p, item).length ? 'rule' : null
}

/** Record one answer. `ok` = found and fixed the mistake, rightly said "looks good", or sent what was meant. */
export function recordAnswer(p: Progress, item: Item, ok: boolean): Progress {
  const s = p.patterns[item.pattern] ?? { tries: 0, right: 0, level: 0, lastRound: 0 }
  const next: PatternStat = {
    tries: s.tries + 1,
    right: s.right + (ok ? 1 : 0),
    level: ok ? Math.min(MAX_LEVEL, s.level + 1) : Math.max(0, s.level - 2),
    lastRound: p.rounds + 1,
  }
  const missed = { ...p.missed }
  const fixed = { ...p.fixed }
  const before = missesOf(p, item)
  if (!ok) {
    // One open miss per rule: a new miss moves it to the sentence just missed.
    for (const id of before) delete missed[id]
    missed[item.id] = p.rounds + 1
    delete fixed[item.point]
  } else {
    // Only a later round puts a miss right: moments after reading the rule proves nothing.
    const earlier = before.filter((id) => missed[id] <= p.rounds)
    for (const id of earlier) delete missed[id]
    if (earlier.length) fixed[item.point] = p.rounds + 1
  }
  return {
    ...p,
    missed,
    fixed,
    seen: [...p.seen.filter((id) => id !== item.id), item.id],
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
 * Pick the next round: `size` items, two of them a choice of meaning (the heart of Tuxie) and one a clean
 * sentence, the rest mistakes.
 * Weak and long-unpractised patterns come first; unseen sentences before seen ones.
 * `rand` is injectable so tests are repeatable.
 */
export function pickRound(bank: Item[], p: Progress, size = 5, rand = Math.random, maxPerPattern = 2): Item[] {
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
  const meanings = byScore(bank.filter((i) => i.kind === 'meaning'))
  // The second choice of meaning is about another topic, or in a one-topic round at least another rule.
  const [first] = meanings
  const second =
    meanings.find((i) => i.pattern !== first.pattern && i.point !== first.point) ?? meanings.find((i) => i.point !== first.point) ?? meanings[1]
  const extras = [cleans[0], first, second].filter((i) => !!i)

  // At most two items from one pattern per round, so a round mixes rules (a topic round lifts this).
  const picked: Item[] = []
  const perPattern = new Map<PatternId, number>()
  const mixed = maxPerPattern <= 2
  for (const item of errors) {
    if (picked.length >= size - extras.length) break
    if (mixed && extras.some((i) => i.point === item.point)) continue // no rule twice in one mixed round
    const n = perPattern.get(item.pattern) ?? 0
    if (n >= maxPerPattern) continue
    perPattern.set(item.pattern, n + 1)
    picked.push(item)
  }
  picked.push(...extras)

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
  passive: 'Passive',
  conditional: 'If and wish',
  relative: 'Who, which, that',
  'phrasal-verb': 'Phrasal verbs',
}

const MAX_REPEATS = 2

/**
 * Missed rules ready to come back, oldest miss first: after at least one round in between, or on a later day
 * (recalling after a gap is what makes it stick). Each comes back in another sentence on the same rule, so it
 * can't be passed by remembering the words; the same sentence only returns when the bank has no other.
 */
export function dueRepeats(bank: Item[], p: Progress, today = new Date()): Item[] {
  const newDay = p.days.at(-1) !== localDay(today)
  const missed = p.missed ?? {}
  return bank
    .filter((i) => i.id in missed && (newDay || p.rounds + 1 - missed[i.id] >= 2))
    .sort((a, b) => missed[a.id] - missed[b.id])
    .filter((i, n, all) => all.findIndex((j) => j.point === i.point) === n)
    .slice(0, MAX_REPEATS)
    .map((i) => sibling(bank, p, i) ?? i)
}

/** Another sentence on the same rule: unseen first, then the one seen longest ago, one with a mistake to find before a correct one. */
function sibling(bank: Item[], p: Progress, item: Item): Item | undefined {
  const cost = (i: Item) => (p.seen.includes(i.id) ? 2 + p.seen.indexOf(i.id) / p.seen.length : 0) + (i.kind === 'clean' ? 1 : 0)
  return bank.filter((i) => i.point === item.point && i.id !== item.id).sort((a, b) => cost(a) - cost(b))[0]
}

/**
 * Swap sentences into a round, each for one of the same kind, so the mix of kinds holds. One on the same rule
 * or topic goes first, so a swap never makes a round test one rule twice.
 */
function withRepeats(round: Item[], due: Item[]): Item[] {
  const out = [...round]
  for (const item of due) {
    if (out.includes(item)) continue
    const free = (i: Item) => i.kind === item.kind && !due.includes(i)
    const by = [(i: Item) => i.point === item.point, (i: Item) => i.pattern === item.pattern, () => true]
    const at = by.map((same) => out.findIndex((i) => free(i) && same(i))).find((n) => n >= 0) ?? -1
    if (at >= 0) out[at] = item
  }
  return out
}

/** The first thing a new player does: one tap, funny, and it shows what Tuxie is about ("I'm so boring"). */
export const OPENER = 'mean-passive-3'

/** A newcomer first sees what their English says to someone (the opener, when it is in the round), then finds a mistake. */
export function newcomerOrder(round: Item[]): Item[] {
  const meaning = round.find((i) => i.id === OPENER) ?? round.find((i) => i.kind === 'meaning')
  const lead: Item[] = [meaning, round.find((i) => i.kind === 'error')].filter((i) => !!i)
  return [...lead, ...round.filter((i) => !lead.includes(i))]
}

export interface Round {
  theme: Theme | null
  items: Item[]
}

/** The next round stays in one scene of life (scenes take turns), plus up to two sentences missed earlier. */
export function pickThemedRound(bank: Item[], p: Progress, rand = Math.random, today = new Date()): Round {
  const themes = playableThemes(bank)
  const theme = themes.length ? themes[p.rounds % themes.length] : null
  const pool = theme ? bank.filter((i) => themeOf(i.context) === theme.id) : bank
  if (p.rounds > 0) return { theme, items: withRepeats(pickRound(pool, p, 5, rand), dueRepeats(bank, p, today)) }
  const opener = pool.filter((i) => i.id === OPENER)
  const rest = pool.filter((i) => !opener.some((o) => o.point === i.point))
  return { theme, items: newcomerOrder(withRepeats(pickRound(rest, p, 5, rand), opener)) }
}

/** Five sentences on one grammar topic, picked from the blind-spot map or a teacher's link. */
export function pickTopicRound(bank: Item[], p: Progress, pattern: PatternId, rand = Math.random): Round {
  const items = pickRound(bank.filter((i) => i.pattern === pattern), p, 5, rand, 4)
  return { theme: null, items: p.rounds === 0 ? newcomerOrder(items) : items }
}

/** Whole days from today to the exam; null without a date, negative once it has passed. */
export function daysToExam(p: Progress, today = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.examDate ?? '')
  if (!m) return null
  const utc = (y: number, mo: number, d: number) => Date.UTC(y, mo, d)
  return Math.round((utc(+m[1], +m[2] - 1, +m[3]) - utc(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000)
}

/** How one pattern shows on the blind-spot map: share right, a colour and a short label. */
export function spotOf(s: PatternStat | undefined): { rate: number | null; tone: 'none' | 'bad' | 'mid' | 'good'; label: string } {
  if (!s || s.tries === 0) return { rate: null, tone: 'none', label: 'not tried' }
  const rate = s.right / s.tries
  const tone = rate >= 0.8 ? 'good' : rate >= 0.5 ? 'mid' : 'bad'
  return { rate, tone, label: `${s.right} of ${s.tries} right` }
}
