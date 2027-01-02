/** Anonymous funnel events. Only these names are counted; anything else is dropped. */
export const EVENT_NAMES = ['visit', 'return', 'comeback', 'round_start', 'round_done', 'signup', 'answer', 'exam_done', 'share', 'reminder', 'report', 'felt'] as const
export type EventName = (typeof EVENT_NAMES)[number]

export interface FunnelEvent {
  name: EventName
  /** Where the visitor came from (?src= or utm_source), lowercased, max 32 chars. */
  source: string
  /** Only for 'answer': how one sentence went, to find confusing items. No person is identified. */
  answer?: AnswerStats
  /** Only for 'report': a player says this item is wrong, and why. */
  report?: { item: string; reason: string }
  /** Only for 'felt': what a player thought of their first round, one of FELT. */
  felt?: string
}

export interface AnswerStats {
  item: string
  /** 'found' = tapped the mistake, 'missed' = tapped another word, 'clean-ok' / 'clean-wrong' for correct sentences,
   *  'meant' / 'not-meant' for a choice between two meanings. */
  spot: 'found' | 'missed' | 'looks-good-wrong' | 'clean-ok' | 'clean-wrong' | 'meant' | 'not-meant'
  /** The word the player tapped (empty for "Looks good"). */
  tapped: string
  /** The fix option they picked (empty if none). */
  picked: string
  ok: boolean
  /** Milliseconds from the sentence appearing to the first tap, and to the final answer. */
  msSpot: number
  msTotal: number
}

const ITEM_ID = /^[a-z0-9-]{1,40}$/
const REASONS = ['also-right', 'unnatural', 'rule-unclear']
const FELT = ['useful', 'easy', 'hard', 'no-exam']
const SPOTS = ['found', 'missed', 'looks-good-wrong', 'clean-ok', 'clean-wrong', 'meant', 'not-meant']
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '')
const ms = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(v, 600_000)) : 0)

function parseAnswer(a: unknown): AnswerStats | undefined {
  if (!a || typeof a !== 'object') return undefined
  const r = a as Record<string, unknown>
  if (typeof r.item !== 'string' || !ITEM_ID.test(r.item)) return undefined
  if (typeof r.spot !== 'string' || !SPOTS.includes(r.spot)) return undefined
  return {
    item: r.item,
    spot: r.spot as AnswerStats['spot'],
    tapped: clip(r.tapped, 40),
    picked: clip(r.picked, 60),
    ok: r.ok === true,
    msSpot: ms(r.msSpot),
    msTotal: ms(r.msTotal),
  }
}

export function parseEvent(body: string): FunnelEvent | null {
  let data: unknown
  try {
    data = JSON.parse(body)
  } catch {
    return null
  }
  if (!data || typeof data !== 'object') return null
  const { e, src, a, r, o } = data as { e?: unknown; o?: unknown; src?: unknown; a?: unknown; r?: { item?: unknown; reason?: unknown } | null }
  if (typeof e !== 'string' || !(EVENT_NAMES as readonly string[]).includes(e)) return null
  const source = typeof src === 'string' ? src.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32) : ''
  if (e === 'report') {
    if (typeof r?.item !== 'string' || !ITEM_ID.test(r.item) || typeof r.reason !== 'string' || !REASONS.includes(r.reason)) return null
    return { name: 'report', source, report: { item: r.item, reason: r.reason } }
  }
  if (e === 'felt') return typeof o === 'string' && FELT.includes(o) ? { name: 'felt', source, felt: o } : null
  if (e !== 'answer') return { name: e as EventName, source }
  const answer = parseAnswer(a)
  return answer ? { name: 'answer', source, answer } : null
}

/**
 * The source to store. Anything served from a preview link (friends-tuxie…, <version>-tuxie…) is
 * 'friends', so testers never count as strangers. Production is the plain `tuxie.` host or a custom domain.
 */
export function sourceFor(source: string, host: string): string {
  const preview = host.endsWith('.workers.dev') && !host.startsWith('tuxie.')
  return preview && source !== 'team' ? 'friends' : source
}

export function eventPoint(event: FunnelEvent, country: string) {
  const a = event.answer
  if (event.report)
    return { indexes: ['report'], blobs: ['report', event.source, country.slice(0, 2), event.report.item, event.report.reason], doubles: [1] }
  if (event.felt) return { indexes: ['felt'], blobs: ['felt', event.source, country.slice(0, 2), event.felt], doubles: [1] }
  if (!a) return { indexes: [event.name], blobs: [event.name, event.source, country.slice(0, 2)], doubles: [1] }
  return {
    indexes: [event.name],
    blobs: [event.name, event.source, country.slice(0, 2), a.item, a.spot, a.tapped, a.picked],
    doubles: [1, a.ok ? 1 : 0, a.msSpot, a.msTotal],
  }
}
