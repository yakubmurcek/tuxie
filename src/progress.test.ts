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
    expect(isComeback(day1, sameDay)).toBe(false)
    expect(isComeback(sameDay, day2)).toBe(true)
    expect(isComeback(day2, day3)).toBe(false)
  })
})
