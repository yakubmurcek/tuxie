import { describe, expect, it } from 'vitest'
import { emptyProgress, finishRound } from './progress'
import { countWords } from './transform'
import { SECRETS, secretToday, secretTomorrow } from './secrets'

const day = (d: number) => new Date(2027, 0, d, 18)

describe('one secret exam tip a day', () => {
  const first = finishRound(emptyProgress(), day(5))
  it('is locked on the first day and opens the next, also before the first round that day', () => {
    expect(secretToday(first, day(5))).toBeNull()
    expect(secretTomorrow(first, day(5))).toBe(SECRETS[0])
    expect(secretToday(first, day(6))).toBe(SECRETS[0])
  })
  it('stays the same all day, however many rounds are played', () => {
    const second = finishRound(finishRound(first, day(6)), day(6))
    expect(secretToday(second, day(6))).toBe(SECRETS[0])
    expect(secretTomorrow(second, day(6))).toBe(SECRETS[1])
  })
  it('waits for a player who skips days instead of skipping a tip', () =>
    expect(secretToday(first, day(20))).toBe(SECRETS[0]))
  it('ends quietly after the last one', () => {
    let p = emptyProgress()
    for (let d = 1; d <= SECRETS.length; d++) p = finishRound(p, day(d))
    expect(secretTomorrow(p, day(SECRETS.length))).toBe(SECRETS.at(-1))
    p = finishRound(p, day(SECRETS.length + 1))
    expect(secretTomorrow(p, day(SECRETS.length + 1))).toBeNull()
  })
  it('shows every tip in two or three short lines', () => {
    for (const s of SECRETS) {
      expect(s.rows.length, s.title).toBeGreaterThanOrEqual(2)
      expect(s.rows.length, s.title).toBeLessThanOrEqual(3)
      for (const r of s.rows) expect(r.text.length + r.verdict.length, r.text).toBeLessThanOrEqual(46)
      for (const r of s.rows) if (r.limit) expect(countWords(r.text) <= r.limit, r.text).toBe(r.tone === 'good')
    }
  })
  it('names a source for every tip', () => {
    for (const s of SECRETS) expect(s.url).toMatch(/^https:\/\/www\.cambridgeenglish\.org\//)
  })
})
