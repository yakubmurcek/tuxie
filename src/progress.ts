import { BANK } from './items/bank'
import type { PointId } from './items/points'
import type { Item, PatternId } from './items/types'
import { sceneOfLife, type Scene } from './scenes'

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
  /** Said once what they thought of the first round, so it isn't asked again. What they said is not kept. */
  felt?: true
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
export const COMEBACK_GAP_MS = 3 * 60 * 60 * 1000

/**
 * True at most once per device: the finished round that adds the player's second day, at least
 * 3 hours after their first round. This is the success target's count.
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

const answered = (p: Progress) =>
  Object.values(p.patterns).reduce((sum, s) => ({ tries: sum.tries + s.tries, right: sum.right + s.right }), { tries: 0, right: 0 })

/** One full round: fewer answers say little about a player. */
const KNOWN_AFTER = 5
const READY_SHARE = 0.7

/**
 * Should this player get B2 sentences on this topic now? Yes after two right in a row there, or when most of
 * their answers are right and they didn't just miss this topic. Null while we don't know the player yet.
 */
export function readyForB2(p: Progress, pattern: PatternId): boolean | null {
  const { tries, right } = answered(p)
  if (tries < KNOWN_AFTER) return null
  const topic = p.patterns[pattern]
  if (topic && topic.level >= 2) return true
  return topic?.level !== 0 && right / tries >= READY_SHARE
}

/**
 * Pick the next round: `size` items, two of them a choice of meaning (the heart of Tuxie) and one a clean
 * sentence, the rest mistakes.
 * Weak and long-unpractised patterns come first; unseen sentences before seen ones.
 * A player who is ready for B2 on a topic gets its B2 sentences first, and at least one B2
 * mistake a round once every topic is met; one who isn't gets the easier ones first.
 * `must` items (missed rules coming back) get their places first, as far as the mix of kinds has room.
 * `rand` is injectable so tests are repeatable.
 */
/** Most players are students: school a little sooner, the office a little later. */
const LEAN: Record<Scene, number> = { friends: 0, school: 3, home: 0, out: 0, work: -3 }

/** Most sentences one scene of life may take in a round; the office gets one when topics are mixed. */
const sceneCap = (scene: Scene, mixed: boolean) => (mixed && scene === 'work' ? 1 : 2)

export function pickRound(bank: Item[], p: Progress, size = 5, rand = Math.random, maxPerPattern = 2, must: Item[] = []): Item[] {
  const seen = new Set(p.seen)
  // Topics whose mistakes the player has met: sending a message on a topic must not make its mistakes look practised.
  const fixedIn = new Set(p.seen.map((id) => byId.get(id)).filter((i) => i?.kind === 'error').map((i) => i!.pattern))
  const need = ({ pattern, kind }: Item) => {
    const s = p.patterns[pattern]
    if (!s || (kind === 'error' && !fixedIn.has(pattern))) return 10 // never tried: high priority
    return MAX_LEVEL - s.level + Math.min(5, p.rounds + 1 - s.lastRound) * 0.5
  }
  const ready = new Map([...new Set(bank.map((i) => i.pattern))].map((x) => [x, readyForB2(p, x)]))
  // Only a new B2 sentence is preferred: once seen it takes turns with the rest, or the same few would return for ever.
  const level = (i: Item) => {
    const r = ready.get(i.pattern)
    if (!i.b2 || r === null) return 0
    return r ? (seen.has(i.id) ? 0 : 3) : -5
  }
  const score = (i: Item) => need(i) * 2 + (seen.has(i.id) ? 0 : 6 + LEAN[sceneOfLife(i.context)]) + level(i) + rand() * 3

  const byScore = (items: Item[]) =>
    items.map((i) => ({ i, s: score(i) })).sort((a, b) => b.s - a.s).map((x) => x.i)

  const of = (kind: Item['kind']) => {
    const first = must.filter((i) => i.kind === kind)
    return [...first, ...byScore(bank.filter((i) => i.kind === kind && !first.includes(i)))]
  }
  const mixed = maxPerPattern <= 2
  const picked: Item[] = []
  /** Take up to `n` items in order, the first choice being those that pass the strictest test. */
  const take = (items: Item[], n: number, ...tests: ((i: Item) => boolean)[]) => {
    for (let k = 0; k < n; k++) {
      const left = items.filter((i) => !picked.includes(i))
      const spread = tests.flatMap((t) => [newScene, roomy].map((ok) => (i: Item) => ok(i) && t(i)))
      const next = left.find((i) => must.includes(i)) ?? [...spread, ...tests, () => true].map((t) => left.find(t)).find((i) => !!i)
      if (next) picked.push(next)
    }
  }
  const inScene = (i: Item) => picked.filter((x) => sceneOfLife(x.context) === sceneOfLife(i.context)).length
  /** A scene this round doesn't have yet, but never at the price of a sentence the player already knows. */
  const newScene = (i: Item) => !inScene(i) && !seen.has(i.id)
  const roomy = (i: Item) => inScene(i) < sceneCap(sceneOfLife(i.context), mixed)
  const newPoint = (i: Item) => !picked.some((x) => x.point === i.point)
  const count = (i: Item) => picked.filter((x) => x.kind === i.kind && x.pattern === i.pattern).length

  // Two messages about different topics (in a one-topic round at least different rules), one clean, the rest
  // mistakes with at most two from one topic; no rule twice where the bank allows it.
  take(of('meaning'), 2, (i) => newPoint(i) && !count(i), newPoint)
  take(of('clean'), 1, newPoint)
  // The harder sentence must fit a scene that still has room.
  // A topic the player hasn't met beats a harder sentence, or topics without B2 sentences would wait for ever.
  const stretch = of('error').filter((i) => i.b2 && ready.get(i.pattern) && !seen.has(i.id) && newPoint(i) && count(i) < maxPerPattern)
  const unmet = bank.some((i) => i.kind === 'error' && !i.b2 && !fixedIn.has(i.pattern) && !stretch.some((x) => x.pattern === i.pattern))
  if (!unmet && must.filter((i) => i.kind === 'error').length < size - picked.length) take(stretch.filter(roomy), 1, () => true)
  const newTopic = (i: Item) => !picked.some((x) => x.pattern === i.pattern)
  take(of('error'), size - picked.length, ...(mixed ? [newTopic] : []), (i) => (newPoint(i) || !mixed) && count(i) < maxPerPattern, (i) => count(i) < maxPerPattern)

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
    .map((i) => sibling(bank, p, i) ?? i)
    // Two choices of meaning on one topic would fill the round's both places with it: the later one waits.
    .filter((i, n, all) => i.kind !== 'meaning' || all.findIndex((j) => j.kind === 'meaning' && j.pattern === i.pattern) === n)
    .slice(0, MAX_REPEATS)
}

/** Another sentence on the same rule: unseen first, then the one seen longest ago, one with a mistake to find before a correct one, a harder one only when no easier one is new. */
function sibling(bank: Item[], p: Progress, item: Item): Item | undefined {
  const cost = (i: Item) => (p.seen.includes(i.id) ? 2 + p.seen.indexOf(i.id) / p.seen.length : 0) + (i.kind === 'clean' ? 1 : 0) + (i.b2 && !item.b2 ? 1.5 : 0)
  return bank.filter((i) => i.point === item.point && i.id !== item.id).sort((a, b) => cost(a) - cost(b))[0]
}

/** The first thing a new player does: one tap, funny, and it shows what Tuxie is about ("I'm so boring"). */
export const OPENER = 'mean-passive-3'

/** A newcomer first sees what their English says to someone (the opener, when it is in the round), then finds a mistake. */
export function newcomerOrder(round: Item[]): Item[] {
  const meaning = round.find((i) => i.id === OPENER) ?? round.find((i) => i.kind === 'meaning')
  const lead: Item[] = [meaning, round.find((i) => i.kind === 'error')].filter((i) => !!i)
  return [...lead, ...round.filter((i) => !lead.includes(i))]
}

/** Nobody's first round yet, also when they came in through a Part 4 link. */
export const isNewcomer = (p: Progress) => p.seen.length === 0

/** True until the player has met a sentence to tap in; then they know how. */
export const neverTapped = (p: Progress) => !p.seen.some((id) => byId.get(id)?.kind !== 'meaning')

/** The next round: every topic and every scene of life, plus up to two rules missed earlier. */
export function pickMixedRound(bank: Item[], p: Progress, rand = Math.random, today = new Date()): Item[] {
  if (!isNewcomer(p)) return pickRound(bank, p, 5, rand, 2, dueRepeats(bank, p, today))
  return newcomerOrder(pickRound(bank, p, 5, rand, 2, bank.filter((i) => i.id === OPENER)))
}

/** Five sentences on one grammar topic, picked from the blind-spot map or a teacher's link. */
export function pickTopicRound(bank: Item[], p: Progress, pattern: PatternId, rand = Math.random): Item[] {
  const items = pickRound(bank.filter((i) => i.pattern === pattern), p, 5, rand, 4)
  return isNewcomer(p) ? newcomerOrder(items) : items
}

/** Whole days from today to the exam; null without a date, negative once it has passed. */
export function daysToExam(p: Progress, today = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.examDate ?? '')
  if (!m) return null
  const utc = (y: number, mo: number, d: number) => Date.UTC(y, mo, d)
  return Math.round((utc(+m[1], +m[2] - 1, +m[3]) - utc(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000)
}

/** Below this many tries a share in percent says more than we know. */
export const FEW_TRIES = 3

/** How one pattern shows on the blind-spot map: share right, a colour and a short label. */
export function spotOf(s: PatternStat | undefined): { rate: number | null; tone: 'none' | 'bad' | 'mid' | 'good'; label: string } {
  if (!s || s.tries === 0) return { rate: null, tone: 'none', label: 'not tried' }
  const rate = s.right / s.tries
  // One or two tries are too few to call a topic weak.
  const tone = rate >= 0.8 ? 'good' : rate >= 0.5 || s.tries < FEW_TRIES ? 'mid' : 'bad'
  return { rate, tone, label: `${s.right} of ${s.tries} right` }
}
