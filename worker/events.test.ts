import { describe, expect, it } from 'vitest'
import { eventPoint, parseEvent } from './events.ts'

describe('funnel events', () => {
  it('accepts a known event and cleans the source', () => {
    expect(parseEvent('{"e":"round_done","src":"TikTok <x>"}')).toEqual({ name: 'round_done', source: 'tiktokx' })
  })

  it('drops unknown events and junk', () => {
    expect(parseEvent('{"e":"steal_data"}')).toBeNull()
    expect(parseEvent('not json')).toBeNull()
    expect(parseEvent('null')).toBeNull()
  })

  it('stores no personal data: only event, source and country', () => {
    expect(eventPoint({ name: 'visit', source: 'reddit' }, 'CZ')).toEqual({
      indexes: ['visit'],
      blobs: ['visit', 'reddit', 'CZ'],
      doubles: [1],
    })
  })

  it('records how one sentence went, without anything personal', () => {
    const e = parseEvent(
      JSON.stringify({ e: 'answer', a: { item: 'sva-03', spot: 'missed', tapped: 'news', picked: 'was', ok: false, msSpot: 4200, msTotal: 9100 } }),
    )
    expect(eventPoint(e!, 'DE')).toEqual({
      indexes: ['answer'],
      blobs: ['answer', '', 'DE', 'sva-03', 'missed', 'news', 'was'],
      doubles: [1, 0, 4200, 9100],
    })
  })

  it('drops answers with a malformed item or outcome', () => {
    expect(parseEvent('{"e":"answer","a":{"item":"<script>","spot":"found"}}')).toBeNull()
    expect(parseEvent('{"e":"answer","a":{"item":"sva-03","spot":"hacked"}}')).toBeNull()
  })

  it('counts a reported sentence by item and reason only', () => {
    const e = parseEvent('{"e":"report","src":"share","r":{"item":"sva-03","reason":"also-right","note":"me@x.cz"}}')
    expect(eventPoint(e!, 'CZ').blobs).toEqual(['report', 'share', 'CZ', 'sva-03', 'also-right'])
    expect(parseEvent('{"e":"report","r":{"item":"sva-03","reason":"free text"}}')).toBeNull()
    expect(parseEvent('{"e":"report","r":null}')).toBeNull()
  })

  it('counts what a player thought of a round, only from the fixed answers', () => {
    const e = parseEvent('{"e":"felt","src":"cz-ucitele","o":"hard","note":"me@x.cz"}')
    expect(eventPoint(e!, 'CZ').blobs).toEqual(['felt', 'cz-ucitele', 'CZ', 'hard'])
    expect(parseEvent('{"e":"felt","o":"I am Jana"}')).toBeNull()
    expect(parseEvent('{"e":"felt"}')).toBeNull()
  })
})
