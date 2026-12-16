import { describe, expect, it } from 'vitest'
import { LINES, lineFor } from './lines'

describe('lineFor', () => {
  it('gives the same line again for the same sentence', () => {
    const a = lineFor('right', 'x-1')
    expect(lineFor('right', 'x-1')).toBe(a)
  })
  it('never repeats the previous line on the next sentence', () => {
    let prev = lineFor('wrong', 'seed-0')
    for (let n = 1; n < 40; n++) {
      const next = lineFor('wrong', `seed-${n}`)
      expect(next).not.toBe(prev)
      expect(LINES.wrong).toContain(next)
      prev = next
    }
  })
})
