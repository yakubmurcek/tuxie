import { describe, expect, it } from 'vitest'
import { THEMES, themeOf } from '../themes'
import { BANK } from './bank'
import { POINTS } from './points'
import { bankProblems, findsMistake, problems, spanOf, tokenize } from './validate'
import type { Item } from './types'

describe('validator', () => {
  const good: Item = {
    kind: 'error', id: 't1', pattern: 'sva', point: 'sva-s', context: 'Slack message',
    wrong: 'She work from home on Fridays.', correct: 'She works from home on Fridays.',
    error: 'work', fix: 'works', distractors: ['working', 'is work'], why: ['No helper verb.', 'Two verbs.'],
    rule: 'With he, she or it in the present simple, the verb takes -s.',
    example: { wrong: 'He play tennis.', right: 'He plays tennis.' },
  }
  it('accepts a good item', () => expect(problems(good)).toEqual([]))
  it('rejects a fix that does not rebuild the correct sentence', () =>
    expect(problems({ ...good, fix: 'worked' }).length).toBeGreaterThan(0))
  it('rejects a wrong option without its reason', () =>
    expect(problems({ ...good, why: ['Only one.', ''] })).toContain('each distractor needs its reason'))
  it('rejects an error that is part of a word', () =>
    expect(spanOf('She works hard.', 'work')).toBeNull())
  it('rejects an also-word that is missing or inside the error', () => {
    expect(problems({ ...good, also: ['Mondays'] }).length).toBe(1)
    expect(problems({ ...good, also: ['work'] }).length).toBe(1)
    expect(problems({ ...good, also: ['She'] })).toEqual([])
  })
  it('finds a multi-word span', () =>
    expect(spanOf('Where you live now?', 'you live')).toEqual([1, 2]))
})

describe('tapping another word that also repairs the sentence', () => {
  const found = (id: string) => {
    const item = BANK.find((i) => i.id === id)
    if (item?.kind !== 'error') throw new Error(`${id} is not an error item`)
    return tokenize(item.wrong).filter((_, i) => findsMistake(item, i))
  }
  it('counts as finding it: that document, or those documents', () => expect(found('article-13')).toEqual(['that', 'documents']))
  it('counts on both sides of a missing word', () => expect(found('comparative-08')).toEqual(['much', 'fluently']))
  it('still wants the mistake everywhere else', () => expect(found('conditional-01')).toEqual(['will', 'rain']))
})

describe('shipped bank', () => {
  it('has no problems', () => expect(bankProblems(BANK)).toEqual([]))
  it('has enough items for a demo', () => expect(BANK.length).toBeGreaterThanOrEqual(40))
  it('has a choice of meaning for every topic and every scene, enough for two in each round', () => {
    const meaning = BANK.filter((i) => i.kind === 'meaning')
    for (const p of new Set(BANK.map((i) => i.pattern))) expect(meaning.filter((i) => i.pattern === p).length, p).toBeGreaterThanOrEqual(2)
    for (const t of THEMES) expect(meaning.filter((i) => themeOf(i.context) === t.id).length, t.id).toBeGreaterThanOrEqual(15)
  })
  it('has at least two sentences for every named rule, so a missed one can return in new words', () => {
    for (const point of Object.keys(POINTS)) expect(BANK.filter((i) => i.point === point).length, point).toBeGreaterThanOrEqual(2)
  })
  it('about one fifth of the sentences to tap in are clean, so "Looks good" stays a real choice', () => {
    const tapped = BANK.filter((i) => i.kind !== 'meaning')
    const clean = tapped.filter((i) => i.kind === 'clean').length / tapped.length
    expect(clean).toBeGreaterThan(0.15)
    expect(clean).toBeLessThan(0.3)
  })
})
