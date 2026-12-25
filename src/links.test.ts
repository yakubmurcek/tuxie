import { describe, expect, it } from 'vitest'
import { BANK } from './items/bank'
import { isNewLink, parseLink, setLink, topicLink } from './links'

const five = BANK.slice(0, 5)

describe('links into practice', () => {
  it('a challenge link opens the same sentences with the score to beat', () => {
    const url = new URL(setLink('https://t.example', five, 4))
    expect(parseLink(url.search, BANK)).toEqual({ kind: 'set', items: five, by: 4 })
    expect(url.searchParams.get('src')).toBe('share')
  })
  it('a topic link opens that topic', () =>
    expect(parseLink(new URL(topicLink('https://t.example', 'conditional')).search, BANK)).toEqual({ kind: 'topic', pattern: 'conditional' }))
  it('opens Part 4', () => expect(parseLink('?part4=1&src=tiktok', BANK)).toEqual({ kind: 'exam' }))
  it('ignores unknown sentences, topics and scores', () => {
    expect(parseLink('?set=nope-01', BANK)).toBeNull()
    expect(parseLink('?topic=<script>', BANK)).toBeNull()
    expect(parseLink('?src=tiktok', BANK)).toBeNull()
    expect(parseLink('?set=sva-01&by=9', BANK)).toMatchObject({ by: null })
    expect(parseLink('?set=sva-01&by=5', BANK)).toMatchObject({ by: null })
  })
  it('is new once per tab, so a reload continues the round', () => {
    const m = new Map<string, string>()
    const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
    expect(isNewLink('?topic=sva', store)).toBe(true)
    expect(isNewLink('?topic=sva', store)).toBe(false)
    expect(isNewLink('?topic=article', store)).toBe(true)
  })
})
