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
})
