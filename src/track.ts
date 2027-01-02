import { phCapture } from './posthog'

/** Anonymous funnel counting: no IDs, no cookies, nothing personal. Sent to /api/event. */
type EventName = 'visit' | 'comeback' | 'round_start' | 'round_done' | 'exam_done' | 'share' | 'reminder'

/** How one sentence went; see worker/events.ts AnswerStats. */
export interface AnswerStats {
  item: string
  spot: 'found' | 'missed' | 'looks-good-wrong' | 'clean-ok' | 'clean-wrong' | 'meant' | 'not-meant'
  tapped: string
  picked: string
  ok: boolean
  msSpot: number
  msTotal: number
}

/** Counts one answered sentence (anonymous), to find items that confuse people. */
export const trackAnswer = (a: AnswerStats) => {
  send({ e: 'answer', src: visitSource(), a })
  phCapture('answer', { ...a, src: visitSource() })
}

/** Why a player says a sentence is off. */
export type ReportReason = 'also-right' | 'unnatural' | 'rule-unclear'

/** A player says a sentence or its rule is wrong (anonymous: only which one and why). */
export const trackReport = (item: string, reason: ReportReason) => {
  send({ e: 'report', src: visitSource(), r: { item, reason } })
  phCapture('report', { item, reason, src: visitSource() })
}

/** What a player thought of their first round; 'no-exam' = they aren't taking B2 First. */
export type Felt = 'useful' | 'easy' | 'hard' | 'no-exam'

/** Counts that one tap (anonymous). */
export const trackFelt = (o: Felt) => {
  send({ e: 'felt', src: visitSource(), o })
  phCapture('felt', { answer: o, src: visitSource() })
}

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

/**
 * Where this visit came from: ?src= or ?utm_source= on the address. Read from the address each time and never
 * stored on the player's device, so counting needs no consent (ePrivacy: storing or reading device data for
 * measurement needs a yes). The app never changes its address, so the tag lasts the whole visit and reloads.
 * Team browsers are always 'team' (their own opt-out flag, set by us on our devices).
 */
export function visitSource(search = location.search): string {
  if (isTeam()) return 'team'
  const params = new URLSearchParams(search)
  return params.get('src') ?? params.get('utm_source') ?? ''
}

export const track = (e: EventName) => {
  send({ e, src: visitSource() })
  if (e !== 'visit') phCapture(e, { src: visitSource() })
}

function send(payload: object) {
  if (import.meta.env.DEV) return
  const body = JSON.stringify(payload)
  if (!navigator.sendBeacon?.('/api/event', body)) void fetch('/api/event', { method: 'POST', body, keepalive: true }).catch(() => {})
}
