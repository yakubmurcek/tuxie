/** Anonymous funnel counting: no IDs, no cookies, nothing personal. Sent to /api/event. */
type EventName = 'visit' | 'return' | 'comeback' | 'round_start' | 'round_done'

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
/** Set on Jakub's and the agents' own browsers by opening the app once with ?team=1 (?team=0 clears it). */
const TEAM_KEY = 'tuxie.team'

/** True when this browser belongs to the team; its events are tagged 'team' and left out of every count. */
export function isTeam(search = location.search, storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = localStorage): boolean {
  try {
    const flag = new URLSearchParams(search).get('team')
    if (flag === '1') storage.setItem(TEAM_KEY, '1')
    if (flag === '0') storage.removeItem(TEAM_KEY)
    return storage.getItem(TEAM_KEY) === '1'
  } catch {
    return false
  }
}

/** Where this visit came from, from ?src= or ?utm_source= on the landing URL; kept for the tab's session. Team browsers are always 'team'. */
export function visitSource(): string {
  if (isTeam()) return 'team'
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
