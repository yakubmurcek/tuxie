import type { Item, PatternId } from './items/types'

/**
 * Links that open straight into practice:
 *   ?set=sva-01.article-03…&by=4   the same sentences a friend just did, and their score
 *   ?topic=conditional             five sentences on one topic (for teachers and posts)
 *   ?part4=1                       key word transformations
 */
export type DeepLink = { kind: 'set'; items: Item[]; by: number | null } | { kind: 'topic'; pattern: PatternId } | { kind: 'exam' }

const MAX_SET = 5

export function parseLink(search: string, bank: Item[]): DeepLink | null {
  const q = new URLSearchParams(search)
  const ids = [...new Set((q.get('set') ?? '').split('.').filter(Boolean))]
  if (ids.length && ids.length <= MAX_SET) {
    const items = ids.map((id) => bank.find((i) => i.id === id))
    if (items.every((i) => !!i)) {
      const by = /^[0-5]$/.test(q.get('by') ?? '') ? Number(q.get('by')) : null
      return { kind: 'set', items, by: by !== null && by <= items.length ? by : null }
    }
  }
  if (q.get('part4') === '1') return { kind: 'exam' }
  const topic = q.get('topic')
  const pattern = bank.find((i) => i.pattern === topic)?.pattern
  return pattern ? { kind: 'topic', pattern } : null
}

export const setLink = (origin: string, items: Item[], score: number) =>
  `${origin}/?set=${items.map((i) => i.id).join('.')}&by=${score}&src=share`

export const topicLink = (origin: string, pattern: PatternId) => `${origin}/?topic=${pattern}&src=share`

const OPENED = 'tuxie.link'

/** True the first time this tab sees the link, so a reload continues the round instead of restarting it. */
export function isNewLink(search: string, storage: Pick<Storage, 'getItem' | 'setItem'> = sessionStorage): boolean {
  try {
    if (storage.getItem(OPENED) === search) return false
    storage.setItem(OPENED, search)
    return true
  } catch {
    return true
  }
}

/** The phone's share sheet, else the clipboard. Resolves to what happened, for the button's label. */
export async function share(text: string, url: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text, url })
      return 'shared'
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return 'cancelled'
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'copied'
  } catch {
    return 'failed'
  }
}
