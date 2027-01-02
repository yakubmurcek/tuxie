import { expect, it } from 'vitest'
import { packPlace, unpackPlace } from './carry'
import { BANK } from './items/bank'
import { dueRepeats, emptyProgress, finishRound, isComeback, recordAnswer } from './progress'
import { secretToday, SECRETS } from './secrets'

const miss = BANK.find((i) => i.kind === 'error')!
const hit = BANK.find((i) => i.kind === 'clean' && i.point !== miss.point)!
const day = (n: number, h = 18) => new Date(2027, 0, n, h)
const played = finishRound(recordAnswer(recordAnswer(emptyProgress(), miss, false), hit, true), day(5))

it('carries missed rules, the secret tip and the comeback into another browser', () => {
  const p = unpackPlace(packPlace(played)!, BANK, day(6))!
  expect(dueRepeats(BANK, p, day(6)).map((i) => i.point)).toEqual([miss.point])
  expect(secretToday(p, day(6))).toBe(SECRETS[0])
  expect(isComeback(p, finishRound(p, day(6)), day(6).getTime())).toBe(true)
  // The same day again is not a comeback.
  expect(isComeback(p, finishRound(p, day(5, 23)), day(5, 23).getTime())).toBe(false)
})
it('does not count a comeback twice when they were already back in the first browser', () => {
  const again = finishRound(played, day(6))
  const p = unpackPlace(packPlace(again)!, BANK, day(7))!
  expect(p.days).toHaveLength(2)
  expect(isComeback(p, finishRound(p, day(7)), day(7).getTime())).toBe(false)
  expect(secretToday(p, day(7))).toBe(SECRETS[1])
})
it('ignores junk and sentences that are gone', () => {
  for (const bad of ['', 'x', '1.1', '99999999999.1.0', '1767600000.0.0', '1767600000.1.1.<b>']) expect(unpackPlace(bad, BANK, day(6))).toBeNull()
  expect(unpackPlace('1767600000.1.1.gone-99', BANK, day(6))!.missed).toEqual({})
  expect(packPlace(emptyProgress())).toBeUndefined()
})
