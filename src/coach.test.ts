import { describe, expect, it } from 'vitest'
import { examLine, hintFor, interludeAfter } from './coach'
import { BANK } from './items/bank'

const error = BANK.find((i) => i.kind === 'error')!
const clean = BANK.find((i) => i.kind === 'clean')!

describe('interludeAfter', () => {
  it('says nothing before the summary', () =>
    expect(interludeAfter({ item: error, results: [true, true, true, true, true], total: 5 })).toBeNull())
  it('steps in after exactly two wrong answers in a row', () => {
    expect(interludeAfter({ item: error, results: [true, false, false], total: 5 })?.kind).toBe('slump')
    expect(interludeAfter({ item: error, results: [false, false], total: 5 })?.kind).toBe('slump')
    expect(interludeAfter({ item: error, results: [false, false, false], total: 5 })?.kind).not.toBe('slump')
  })
  it('marks halfway after sentence 3', () => {
    expect(interludeAfter({ item: error, results: [true, false, true], total: 5 })?.kind).toBe('halfway')
  })
  it('gives an exam tip after a caught slip, but not two tips in a row', () => {
    expect(interludeAfter({ item: error, results: [true], total: 5 })?.kind).toBe('tip')
    expect(interludeAfter({ item: error, results: [true, true], total: 5, lastKind: 'tip' })).toBeNull()
  })
  it('gives no tip after a miss or a clean sentence', () => {
    expect(interludeAfter({ item: error, results: [false], total: 5 })).toBeNull()
    expect(interludeAfter({ item: clean, results: [true], total: 5 })).toBeNull()
  })
  it('never repeats the previous slump line', () => {
    let prev = ''
    for (let n = 0; n < 20; n++) {
      const item = BANK[n]
      const text = interludeAfter({ item, results: [true, false, false], total: 5 })!.text
      expect(text).not.toBe(prev)
      prev = text
    }
  })
})

describe('hintFor', () => {
  it('never contains the answer', () => {
    for (const item of BANK) if (item.kind === 'error') expect(hintFor(item).toLowerCase()).not.toContain(` ${item.fix.toLowerCase()} `)
  })
})

describe('examLine', () => {
  it('counts only caught slips, not clean sentences', () =>
    expect(examLine([error, error, clean], [true, false, true])).toBe('Caught 1 of 2 slips an examiner would mark.'))
  it('celebrates a clean sweep in correct English', () => {
    expect(examLine([error, error, clean], [true, true, false])).toMatch(/^Caught both slips/)
    expect(examLine([error, error, error], [true, true, true])).toMatch(/^Caught all 3 slips/)
  })
})

describe('line length', () => {
  it('keeps every Tuxie line short enough for one or two bubble lines', async () => {
    const { LINES } = await import('./lines')
    for (const l of Object.values(LINES).flat()) expect(l.length, l).toBeLessThanOrEqual(46)
  })
})
