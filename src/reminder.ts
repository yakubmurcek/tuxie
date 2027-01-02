/**
 * A practice reminder, once or daily, in the player's own calendar: no email address, no account, nothing to
 * unsubscribe from. iPhones and computers get an .ics file from the Worker, Android a Google Calendar link.
 * Times are "floating" (no time zone), so 19:00 means 19:00 wherever the phone is.
 */
export interface Reminder {
  /** First day and last day, yyyy-mm-dd. */
  from: string
  until: string
  /** hh:mm, 24-hour. */
  time: string
  /** Missed rules waiting that day, and whether a secret tip opens: both go in the title. */
  missed?: number
  tip?: boolean
  /** The player's place, for when the link opens in another browser than the one they played in (src/carry.ts). */
  back?: string
}

const TITLE = 'Tuxie: 90 seconds of B2 First'
const MINUTES = 5

export const missedRules = (n: number) => `${n} missed ${n === 1 ? 'rule' : 'rules'}`

/** What waits is the reason to tap, so it is the title the phone shows. */
function title(r: Reminder): string {
  const waiting = [r.missed ? missedRules(r.missed) : '', r.tip ? 'a secret exam tip' : ''].filter(Boolean)
  return waiting.length ? `Tuxie: ${waiting.join(' and ')}` : TITLE
}

const day = (iso: string) => iso.replaceAll('-', '')
const isDay = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))
const isTime = (s: string | null): s is string => !!s && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)

const start = (r: Reminder) => `${day(r.from)}T${r.time.replace(':', '')}00`
const rule = (r: Reminder) => `RRULE:FREQ=DAILY;UNTIL=${day(r.until)}T235959`
// After the #, so the player's place is never sent to a server when the link opens.
const link = (origin: string, r: Reminder) => `${origin}/?src=reminder${r.back ? `#back=${r.back}` : ''}`
/** Calendar files keep lines under 75 characters; a longer one goes on after a line break and a space. */
const fold = (line: string) => line.replace(/(.{73})(?=.)/g, '$1\r\n ')

export function icsFor(r: Reminder, origin: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tuxie//Practice reminder//EN',
    'BEGIN:VEVENT',
    `UID:practice-${start(r)}-${day(r.until)}@tuxie`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start(r)}`,
    `DURATION:PT${MINUTES}M`,
    ...(r.until > r.from ? [rule(r)] : []),
    `SUMMARY:${title(r)}`,
    `DESCRIPTION:${link(origin, r)}`,
    `URL:${link(origin, r)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${title(r)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
    .map(fold)
    .join('\r\n')
}

export function googleUrl(r: Reminder, origin: string): string {
  const [h, m] = r.time.split(':').map(Number)
  // Clamped to the same day: a reminder at 23:58 just ends at 23:59.
  const end = Math.min(h * 60 + m + MINUTES, 23 * 60 + 59)
  const pad = (n: number) => String(n).padStart(2, '0')
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title(r),
    details: link(origin, r),
    dates: `${start(r)}/${day(r.from)}T${pad(Math.floor(end / 60))}${pad(end % 60)}00`,
  })
  if (r.until > r.from) q.set('recur', rule(r))
  return `https://calendar.google.com/calendar/render?${q}`
}

/** The address of the calendar file for this reminder. */
export function icsUrl(r: Reminder, origin: string): string {
  const q = new URLSearchParams({ from: r.from, until: r.until, time: r.time })
  if (r.missed) q.set('missed', String(r.missed))
  if (r.tip) q.set('tip', '1')
  if (r.back) q.set('back', r.back)
  return `${origin}/api/reminder?${q}`
}

/**
 * The way out of an app's own browser (Facebook, Instagram…), which can't add to a calendar: an address that opens
 * `url` in the phone's real browser. '' when that app has no known way out, null when this is a real browser.
 * Which app allows what: github.com/shalanah/inapp-debugger.
 */
export function wayOut(url: string, ua: string): string | null {
  const tiktok = /musical_ly|bytedance|tiktok/i.test(ua)
  if (!tiktok && !/FBAN|FBAV|FB_IAB|Instagram|Barcelona/.test(ua)) return null
  if (/android/i.test(ua)) return `${url.replace(/^https:/, 'intent:')}#Intent;scheme=https;end`
  if (tiktok) return ''
  return /Instagram/.test(ua) ? `instagram://extbrowser/?url=${encodeURIComponent(url)}` : `x-safari-${url}`
}

/** Tomorrow at the time they play today: the hour that already suits them, but never at night. */
export function nextTime(now = new Date()): string {
  const min = Math.min(Math.max(Math.floor((now.getHours() * 60 + now.getMinutes()) / 5) * 5, 7 * 60), 21 * 60 + 30)
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}

/** GET /api/reminder?from=…&until=…&time=…[&missed=2][&tip=1][&back=…] → the calendar file. */
export function reminderResponse(url: URL): Response {
  const from = url.searchParams.get('from')
  const until = url.searchParams.get('until')
  const time = url.searchParams.get('time')
  const missed = url.searchParams.get('missed') ?? ''
  const back = url.searchParams.get('back') ?? ''
  if (!isDay(from) || !isDay(until) || !isTime(time) || until < from || !/^\d?$/.test(missed) || !/^[a-z0-9.-]{0,800}$/.test(back)) return new Response('Bad reminder', { status: 400 })
  return new Response(icsFor({ from, until, time, missed: Number(missed), tip: url.searchParams.get('tip') === '1', back }, url.origin), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="tuxie-reminder.ics"',
      'Cache-Control': 'no-store',
    },
  })
}
