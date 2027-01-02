import { describe, expect, it } from 'vitest'
import { SCENES, sceneOfLife } from './scenes'
import { BANK } from './items/bank'
import { OPENER,
  daysToExam,
  dueRepeats,
  emptyProgress,
  finishRound,
  isComeback,
  localDay,
  missedBefore,
  pickMixedRound,
  pickTopicRound,
  readyForB2,
  recordAnswer,
  spotOf,
} from './progress'

/** Repeatable random numbers (mulberry32). */
const seeded = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

describe('blind-spot map', () => {
  it('shows a topic answered right every time as good, not weak', () =>
    expect(spotOf({ tries: 1, right: 1, level: 1, lastRound: 1 })).toEqual({ rate: 1, tone: 'good', label: '1 of 1 right' }))
  it('shows 1 of 3 as weak', () => expect(spotOf({ tries: 3, right: 1, level: 1, lastRound: 1 }).tone).toBe('bad'))
  it('does not call a topic weak after one miss', () => expect(spotOf({ tries: 1, right: 0, level: 0, lastRound: 1 }).tone).toBe('mid'))
  it('marks untried topics', () => expect(spotOf(undefined).label).toBe('not tried'))
})

describe('days and comebacks', () => {
  it('uses the local calendar date, not UTC', () => {
    expect(localDay(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05')
  })

  it('counts a comeback exactly once: the round that adds the second day', () => {
    const day1 = finishRound(emptyProgress(), new Date(2027, 0, 5, 10))
    const sameDay = finishRound(day1, new Date(2027, 0, 5, 18))
    const day2 = finishRound(sameDay, new Date(2027, 0, 6, 9))
    const day3 = finishRound(day2, new Date(2027, 0, 7, 9))
    const at = (d: number, h: number) => new Date(2027, 0, d, h).getTime()
    expect(isComeback(day1, sameDay, at(5, 18))).toBe(false)
    expect(isComeback(sameDay, day2, at(6, 9))).toBe(true)
    expect(isComeback(day2, day3, at(7, 9))).toBe(false)
  })

  it('counts a late evening round plus the next early morning', () => {
    const late = finishRound(emptyProgress(), new Date(2027, 0, 5, 22))
    const morning = finishRound(late, new Date(2027, 0, 6, 5, 30))
    expect(isComeback(late, morning, new Date(2027, 0, 6, 5, 30).getTime())).toBe(true)
  })

  it('does not count one sitting across midnight as a comeback', () => {
    const late = finishRound(emptyProgress(), new Date(2027, 0, 5, 23, 50))
    const after = finishRound(late, new Date(2027, 0, 6, 0, 10))
    expect(isComeback(late, after, new Date(2027, 0, 6, 0, 10).getTime())).toBe(false)
  })
})

describe('missed rules come back', () => {
  const miss = BANK.find((i) => i.id === 'sva-01')!
  const day = new Date(2027, 0, 5, 10)
  const afterMiss = finishRound(recordAnswer(emptyProgress(), miss, false), day)

  it('waits one round on the same day, but not until the next day', () => {
    expect(dueRepeats(BANK, afterMiss, day)).toEqual([])
    expect(dueRepeats(BANK, finishRound(afterMiss, day), day)).toHaveLength(1)
    expect(dueRepeats(BANK, afterMiss, new Date(2027, 0, 6, 9))).toHaveLength(1)
  })
  it('comes back as another sentence on the same rule, unseen first', () => {
    const [back] = dueRepeats(BANK, afterMiss, new Date(2027, 0, 6, 9))
    expect(back.point).toBe(miss.point)
    expect(back.id).not.toBe(miss.id)
    const [later] = dueRepeats(BANK, { ...afterMiss, seen: [...afterMiss.seen, back.id] }, new Date(2027, 0, 6, 9))
    expect([miss.id, back.id]).not.toContain(later.id)
  })
  it('falls back to the same sentence when the bank has no other for that rule', () => {
    expect(dueRepeats([miss], afterMiss, new Date(2027, 0, 6, 9))).toEqual([miss])
  })
  it('is put right by another sentence, and reopened by a new miss', () => {
    const [back] = dueRepeats(BANK, afterMiss, new Date(2027, 0, 6, 9))
    expect(missedBefore(afterMiss, miss)).toBe('same')
    expect(missedBefore(afterMiss, back)).toBe('rule')
    const fixed = recordAnswer(afterMiss, back, true)
    expect(fixed.missed).toEqual({})
    expect(fixed.fixed).toEqual({ 'sva-s': 2 })
    const again = recordAnswer(fixed, back, false)
    expect(Object.keys(again.missed!)).toEqual([back.id])
    expect(again.fixed).toEqual({})
  })
  it('is not put right by another sentence in the round it was missed in', () => {
    const [back] = dueRepeats(BANK, afterMiss, new Date(2027, 0, 6, 9))
    const sameRound = recordAnswer(recordAnswer(emptyProgress(), miss, false), back, true)
    expect(Object.keys(sameRound.missed!)).toEqual([miss.id])
    expect(sameRound.fixed).toEqual({})
  })
  it('goes through every sentence of a rule before one returns', () => {
    let p = afterMiss
    const met = [miss.id]
    for (let d = 6; d < 14; d++) {
      const [next] = dueRepeats(BANK, p, new Date(2027, 0, d, 9))
      met.push(next.id)
      p = finishRound(recordAnswer(p, next, false), new Date(2027, 0, d, 9))
    }
    const all = BANK.filter((i) => i.point === miss.point).length
    expect(new Set(met.slice(0, all)).size).toBe(all)
  })
  it('gives each missed rule one place, also with old progress holding two misses of it', () => {
    const p = { ...afterMiss, missed: { 'sva-01': 1, 'sva-02': 1, 'article-01': 1 } }
    expect(dueRepeats(BANK, p, new Date(2027, 0, 6, 9)).map((i) => i.point).sort()).toEqual(['a-needed', 'sva-s'])
  })
  it('a first right answer is not a fixed rule', () => {
    expect(recordAnswer(emptyProgress(), miss, true).fixed).toEqual({})
  })
  it('puts it in the next round and keeps five sentences with one correct one', () => {
    for (let n = 0; n < 50; n++) {
      const items = pickMixedRound(BANK, afterMiss, Math.random, new Date(2027, 0, 6, 9))
      expect(items.some((i) => i.point === miss.point && i.id !== miss.id)).toBe(true)
      expect(new Set(items).size).toBe(5)
      expect(items.filter((i) => i.kind === 'clean')).toHaveLength(1)
    }
  })
  it('stops once it is answered right', () => {
    const fixed = recordAnswer(afterMiss, miss, true)
    expect(dueRepeats(BANK, fixed, new Date(2027, 0, 7))).toEqual([])
  })
  it('works for players from before this existed', () => {
    const old = { ...finishRound(emptyProgress(), day), missed: undefined }
    expect(dueRepeats(BANK, old, new Date(2027, 0, 6))).toEqual([])
  })
})

describe('rounds', () => {
  it('every round holds two choices of meaning on different topics, two mistakes and one correct sentence', () => {
    let p = finishRound(emptyProgress())
    for (let n = 0; n < 400; n++) {
      const items = pickMixedRound(BANK, p)
      expect(items.map((i) => i.kind).sort()).toEqual(['clean', 'error', 'error', 'meaning', 'meaning'])
      const [a, b] = items.filter((i) => i.kind === 'meaning')
      expect(a.point).not.toBe(b.point)
      expect(a.pattern).not.toBe(b.pattern)
      p = finishRound(items.reduce((q, i) => recordAnswer(q, i, n % 2 === 0), p))
    }
  })
  it("a newcomer first sees what their English says, then finds a mistake", () => {
    for (let n = 0; n < 50; n++) {
      const items = pickMixedRound(BANK, emptyProgress())
      expect(items[0].id).toBe(OPENER)
      expect(items[1].kind).toBe('error')
      expect(items.filter((i) => i.point === items[0].point)).toHaveLength(1)
      expect(items.map((i) => i.kind).sort()).toEqual(['clean', 'error', 'error', 'meaning', 'meaning'])
    }
  })
  it('meets every choice of meaning before one returns to a player who gets them right', () => {
    let p = finishRound(emptyProgress())
    const total = BANK.filter((i) => i.kind === 'meaning').length
    const met: string[] = []
    for (let n = 0; n < 20; n++) {
      const items = pickMixedRound(BANK, p)
      met.push(...items.filter((i) => i.kind === 'meaning').map((i) => i.id))
      p = finishRound(items.reduce((q, i) => recordAnswer(q, i, true), p))
    }
    expect(new Set(met).size).toBeGreaterThanOrEqual(Math.min(total, 30))
  })
  it('meets mistakes from every topic within 20 rounds, although messages come from the same topics', () => {
    let p = emptyProgress()
    const met = new Set<string>()
    for (let n = 0; n < 20; n++) {
      const items = pickMixedRound(BANK, p)
      for (const i of items) if (i.kind === 'error') met.add(i.pattern)
      p = finishRound(items.reduce((q, i, k) => recordAnswer(q, i, (n + k) % 5 > 1), p))
    }
    expect(met.size).toBe(new Set(BANK.map((i) => i.pattern)).size)
  })
  // Seeds where a harder sentence used to come from a scene that was already full.
  it.each([22, 700, 785])('mixes scenes of life: never mostly one of them, and office talk at most once (seed %i)', (seed) => {
    const rand = seeded(seed)
    let p = emptyProgress()
    for (let n = 0; n < 40; n++) {
      const day = new Date(2027, 0, 5 + n)
      const back = new Set(dueRepeats(BANK, p, day))
      const items = pickMixedRound(BANK, p, rand, day)
      const scenes = items.filter((i) => !back.has(i)).map((i) => sceneOfLife(i.context))
      for (const s of SCENES) expect(scenes.filter((x) => x === s).length, s).toBeLessThanOrEqual(s === 'work' ? 1 : 2)
      p = finishRound(items.reduce((q, i, k) => recordAnswer(q, i, (n + k) % 3 > 0), p), day)
    }
  })
  it('every topic fills a round of its own', () => {
    for (const pattern of new Set(BANK.map((i) => i.pattern))) {
      const items = pickTopicRound(BANK, finishRound(emptyProgress()), pattern)
      expect(items).toHaveLength(5)
      expect(items.every((i) => i.pattern === pattern)).toBe(true)
    }
  })
})

describe('days to the exam', () => {
  const on = (examDate?: string) => daysToExam({ ...emptyProgress(), examDate }, new Date(2027, 2, 27, 23, 30))
  it('counts calendar days, also across the clock change', () => {
    expect(on('2027-03-29')).toBe(2)
    expect(on('2027-03-27')).toBe(0)
    expect(on('2027-03-20')).toBe(-7)
  })
  it('is null without a usable date', () => {
    expect(on()).toBeNull()
    expect(on('soon')).toBeNull()
  })
})

describe('B2 sentences go to players who are ready for them', () => {
  /** B2 mistakes and correct sentences per round over `rounds` rounds, for a player who answers by `ok`. */
  const b2PerRound = (ok: (n: number) => boolean, rounds = 8) => {
    let total = 0
    for (let run = 0; run < 40; run++) {
      let p = emptyProgress()
      let n = 0
      for (let r = 0; r < rounds; r++) {
        const day = new Date(2027, 0, 5 + r)
        const items = pickMixedRound(BANK, p, Math.random, day)
        if (r > 0) total += items.filter((i) => i.b2).length
        p = finishRound(items.reduce((q, i) => recordAnswer(q, i, ok(n++)), p), day)
      }
    }
    return total / 40 / (rounds - 1)
  }
  const stat = (tries: number, right: number, level: number) => ({ tries, right, level, lastRound: 1 })

  it('knows nothing before one full round', () =>
    expect(readyForB2({ ...emptyProgress(), patterns: { sva: stat(4, 4, 4) } }, 'sva')).toBeNull())
  it('is ready on every topic when most answers are right, but not on the one just missed', () => {
    const p = { ...emptyProgress(), patterns: { sva: stat(8, 8, 4), passive: stat(1, 0, 0) } }
    expect(readyForB2(p, 'conditional')).toBe(true)
    expect(readyForB2(p, 'passive')).toBe(false)
  })
  it('lets a player with a weak start climb on a topic they now get right', () => {
    const p = { ...emptyProgress(), patterns: { sva: stat(20, 4, 0), passive: stat(6, 2, 2) } }
    expect(readyForB2(p, 'passive')).toBe(true)
    expect(readyForB2(p, 'sva')).toBe(false)
  })
  it('gives a strong player well over one a round, and a struggling one fewer than one', () => {
    expect(b2PerRound(() => true)).toBeGreaterThan(1.5)
    expect(b2PerRound((n) => n % 5 < 2)).toBeLessThan(1)
  })
  it('brings a missed rule back in a new easier sentence before a harder one', () => {
    const miss = BANK.find((i) => i.id === 'preposition-01')!
    const p = finishRound(recordAnswer({ ...emptyProgress(), seen: ['preposition-03'] }, miss, false), new Date(2027, 0, 5))
    expect(dueRepeats(BANK, p, new Date(2027, 0, 6)).map((i) => i.id)).toEqual(['preposition-10'])
  })
  it('keeps going through all sentences of a topic once a strong player has seen them', () => {
    let p = finishRound({ ...emptyProgress(), seen: BANK.map((i) => i.id), patterns: { comparative: stat(9, 9, 4) } })
    const met = new Set<string>()
    for (let n = 0; n < 20; n++) {
      const items = pickTopicRound(BANK, p, 'comparative')
      items.filter((i) => i.kind !== 'meaning').forEach((i) => met.add(i.id))
      p = finishRound(items.reduce((q, i) => recordAnswer(q, i, true), p))
    }
    expect(met.size).toBeGreaterThanOrEqual(10)
  })
})
