import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { closesMoment } from './coach'
import { BANK } from './items/bank'
import { MeaningRound } from './Meaning'
import { RoundLook } from './RoundLook'

const props = { index: 1, total: 5, streak: 0, onDone: () => {} }

/** With the keyboard, Enter once answered the hidden sentence behind Tuxie's tip. */
describe("while Tuxie talks over the round", () => {
  it.each([true, false])('the sentence behind is out of reach only then (paused: %s)', (paused) => {
    for (const item of [BANK.find((i) => i.kind === 'error')!, BANK.find((i) => i.kind === 'meaning')!]) {
      const html = renderToStaticMarkup(item.kind === 'meaning' ? <MeaningRound item={item} paused={paused} {...props} /> : <RoundLook item={item} paused={paused} {...props} />)
      expect(/^<div[^>]* inert=/.test(html), item.id).toBe(paused)
    }
  })
  it('Enter, Space and Escape close it, Tab does not', () =>
    expect(['Enter', ' ', 'Escape', 'Tab'].filter(closesMoment)).toEqual(['Enter', ' ', 'Escape']))
})
