import { describe, expect, it } from 'vitest'
import { emptyProgress, finishRound, isComeback, localDay, spotOf } from './progress'

describe('blind-spot map', () => {
  it('shows a topic answered right every time as good, not weak', () =>
    expect(spotOf({ tries: 1, right: 1, level: 1, lastRound: 1 })).toEqual({ rate: 1, tone: 'good', label: '1 of 1 right' }))
  it('shows 1 of 3 as weak', () => expect(spotOf({ tries: 3, right: 1, level: 1, lastRound: 1 }).tone).toBe('bad'))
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
