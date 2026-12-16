import type { Item } from './types'

const files = import.meta.glob<{ default: Item[] }>('./bank/*.json', { eager: true })

/** Every shipped item, from the checked JSON files in ./bank. */
export const BANK: Item[] = Object.values(files).flatMap((m) => m.default)
