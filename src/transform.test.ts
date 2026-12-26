import { describe, expect, it } from 'vitest'
import { countWords, markAnswer, normalize, pickSet, TRANSFORMATIONS, usesKey } from './transform'

const byKey = (key: string) => TRANSFORMATIONS.find((t) => t.key === key)!

describe('every Part 4 question', () => {
  it.each(TRANSFORMATIONS.map((t) => [t.id, t] as const))('%s: every accepted answer obeys the exam rules', (_, t) => {
    for (const f of t.first)
      for (const s of t.second) {
        const a = `${f} ${s}`
        expect(countWords(a), a).toBeGreaterThanOrEqual(2)
        expect(countWords(a), a).toBeLessThanOrEqual(5)
        expect(usesKey(t, a), a).toBe(true)
        expect(markAnswer(t, a), a).toBe(2)
      }
    expect(t.rule.length).toBeLessThanOrEqual(120)
  })
  it('has unique ids', () => expect(new Set(TRANSFORMATIONS.map((t) => t.id)).size).toBe(TRANSFORMATIONS.length))
})

describe('marking', () => {
  const seen = byKey('SEEN')
  it('accepts long forms, capitals, curly quotes and a full stop', () => {
    expect(markAnswer(seen, 'have not seen Marta since')).toBe(2)
    expect(markAnswer(seen, 'HAVEN’T SEEN marta since.')).toBe(2)
  })
  it('gives one mark for one right half', () => {
    expect(markAnswer(seen, "haven't seen Marta from")).toBe(1)
    expect(markAnswer(seen, "didn't seen Marta since")).toBe(1)
  })
  it('gives nothing without the key word or outside 2–5 words', () => {
    expect(markAnswer(seen, "haven't met Marta since")).toBe(0)
    expect(markAnswer(seen, 'seen')).toBe(0)
    expect(markAnswer(seen, "haven't seen my friend Marta since")).toBe(0)
    expect(markAnswer(seen, '')).toBe(0)
  })
  const byId = (id: string) => TRANSFORMATIONS.find((t) => t.id === id)!
  it.each([
    ['kwt-16', "if I'd brought"],
    ['kwt-19', "wishes he'd not shouted"],
    ['kwt-10', "'s been learning"],
    ['kwt-13', "'s not old enough"],
    ['kwt-24', '’s said to be'],
    ['kwt-03', 'wish that I could come'],
    ['kwt-20', 'when did you start to'],
  ])('%s: "%s" is not marked down for a contraction or a small word', (id, a) => expect(markAnswer(byId(id), a)).toBe(2))
  it('wants the key word unchanged, so a contraction of NOT breaks the rule', () =>
    expect(markAnswer(byId('kwt-05'), "we mustn't touch")).toBe(0))
  it("counts contractions as two words, can't as one", () => {
    expect(countWords("haven't seen")).toBe(3)
    expect(countWords("can't swim")).toBe(2)
    expect(normalize("  I'd rather  go ")).toBe('i would rather go')
  })
})

describe('pickSet', () => {
  it('gives unseen questions first, then starts again', () => {
    expect(pickSet([]).map((t) => t.id)).toEqual(['kwt-01', 'kwt-02', 'kwt-03'])
    const allButOne = TRANSFORMATIONS.slice(1).map((t) => t.id)
    expect(pickSet(allButOne).map((t) => t.id)).toEqual(['kwt-01', 'kwt-02', 'kwt-03'])
  })
  it('moves on after the last question: the longest unseen come first', () => {
    const order = [...TRANSFORMATIONS.slice(3), ...TRANSFORMATIONS.slice(0, 3)].map((t) => t.id)
    expect(pickSet(order).map((t) => t.id)).toEqual(['kwt-04', 'kwt-05', 'kwt-06'])
  })
})
