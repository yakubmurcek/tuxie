import { describe, expect, it } from 'vitest'
import { spotOf } from './progress'

describe('blind-spot map', () => {
  it('shows a topic answered right every time as good, not weak', () =>
    expect(spotOf({ tries: 1, right: 1, level: 1, lastRound: 1 })).toEqual({ rate: 1, tone: 'good', label: '1 of 1 right' }))
  it('shows 1 of 3 as weak', () => expect(spotOf({ tries: 3, right: 1, level: 1, lastRound: 1 }).tone).toBe('bad'))
  it('marks untried topics', () => expect(spotOf(undefined).label).toBe('not tried'))
})
