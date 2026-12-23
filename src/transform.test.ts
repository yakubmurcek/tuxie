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
  it('accepts both places for the object of a phrasal verb', () =>
    expect(markAnswer(byKey('CALLED'), 'called the picnic off')).toBe(2))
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
    expect(pickSet(TRANSFORMATIONS.map((t) => t.id))).toHaveLength(3)
  })
})
