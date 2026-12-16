import { describe, expect, it } from 'vitest'
import { BANK } from './bank'
import { bankProblems, problems, spanOf } from './validate'
import type { Item } from './types'

describe('validator', () => {
  const good: Item = {
    kind: 'error', id: 't1', pattern: 'sva', context: 'Slack message',
    wrong: 'She work from home on Fridays.', correct: 'She works from home on Fridays.',
    error: 'work', fix: 'works', distractors: ['working', 'is work'],
    rule: 'With he, she or it in the present simple, the verb takes -s.',
    example: { wrong: 'He play tennis.', right: 'He plays tennis.' },
  }
  it('accepts a good item', () => expect(problems(good)).toEqual([]))
  it('rejects a fix that does not rebuild the correct sentence', () =>
    expect(problems({ ...good, fix: 'worked' }).length).toBeGreaterThan(0))
  it('rejects an error that is part of a word', () =>
    expect(spanOf('She works hard.', 'work')).toBeNull())
  it('finds a multi-word span', () =>
    expect(spanOf('Where you live now?', 'you live')).toEqual([1, 2]))
})

describe('shipped bank', () => {
  it('has no problems', () => expect(bankProblems(BANK)).toEqual([]))
  it('has enough items for a demo', () => expect(BANK.length).toBeGreaterThanOrEqual(40))
  it('is about one fifth clean sentences', () => {
    const clean = BANK.filter((i) => i.kind === 'clean').length / BANK.length
    expect(clean).toBeGreaterThan(0.15)
    expect(clean).toBeLessThan(0.3)
  })
})
