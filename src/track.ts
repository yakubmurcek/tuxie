/** Anonymous funnel counting: no IDs, no cookies, nothing personal. Sent to /api/event. */
type EventName = 'visit' | 'return' | 'round_start' | 'round_done'

/** How one sentence went; see worker/events.ts AnswerStats. */
export interface AnswerStats {
  item: string
  spot: 'found' | 'missed' | 'looks-good-wrong' | 'clean-ok' | 'clean-wrong'
  tapped: string
  picked: string
  ok: boolean
  msSpot: number
  msTotal: number
}

/** Counts one answered sentence (anonymous), to find items that confuse people. */
export const trackAnswer = (a: AnswerStats) => send({ e: 'answer', src: visitSource(), a })

const SOURCE_KEY = 'tuxie.src'

/** Where this visit came from, from ?src= or ?utm_source= on the landing URL; kept for the tab's session. */
export function visitSource(): string {
  const params = new URLSearchParams(location.search)
  const fromUrl = params.get('src') ?? params.get('utm_source')
  if (fromUrl) sessionStorage.setItem(SOURCE_KEY, fromUrl)
  return sessionStorage.getItem(SOURCE_KEY) ?? ''
}

export const track = (e: EventName) => send({ e, src: visitSource() })

function send(payload: object) {
  if (import.meta.env.DEV) return
  const body = JSON.stringify(payload)
  if (!navigator.sendBeacon?.('/api/event', body)) void fetch('/api/event', { method: 'POST', body, keepalive: true }).catch(() => {})
}
