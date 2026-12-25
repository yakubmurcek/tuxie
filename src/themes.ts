import type { Item } from './items/types'

export interface Theme {
  id: 'work' | 'friends' | 'home' | 'out'
  title: string
  icon: string
}

/** In the order rounds visit them; a new player starts with friends, where the opener lives. */
export const THEMES: Theme[] = [
  { id: 'friends', title: 'Chats with friends', icon: '💬' },
  { id: 'work', title: 'Work messages', icon: '💼' },
  { id: 'home', title: 'Home and flat', icon: '🏠' },
  { id: 'out', title: 'Travel and shopping', icon: '✈️' },
]

/** Which scene of life an item's context belongs to, so a round can stay in one scene. */
export function themeOf(context: string): Theme['id'] {
  const c = context.toLowerCase()
  if (/airport|travel|trip|hotel|shop|gym\b|members/.test(c) && !/buddy|friend/.test(c)) return 'out'
  if (/colleague|coworker|slack|team|client|customer|interview/.test(c)) return 'work'
  if (/flatmate|landlord|neighbour/.test(c)) return 'home'
  return 'friends'
}

/** Themes that can fill a whole round: enough mistakes plus at least one clean sentence. */
export function playableThemes(bank: Item[], size = 5): Theme[] {
  return THEMES.filter((t) => {
    const items = bank.filter((i) => themeOf(i.context) === t.id)
    return items.filter((i) => i.kind === 'error').length >= size - 1 && items.some((i) => i.kind === 'clean')
  })
}
