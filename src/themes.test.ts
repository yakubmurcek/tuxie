import { describe, expect, it } from 'vitest'
import { BANK } from './items/bank'
import { playableThemes, themeOf } from './themes'

describe('themes', () => {
  it('sorts contexts into scenes', () => {
    expect(themeOf('Slack message')).toBe('work')
    expect(themeOf('Text to a flatmate')).toBe('home')
    expect(themeOf('Airport chat')).toBe('out')
    expect(themeOf('Chat with a gym friend')).toBe('friends')
    expect(themeOf('Email to a gym')).toBe('out')
  })
  it('every theme can fill a round with the current sentences', () =>
    expect(playableThemes(BANK).map((t) => t.id)).toEqual(['work', 'friends', 'home', 'out']))
})
