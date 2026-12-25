/**
 * A daily practice reminder in the player's own calendar: no email address, no account, nothing to
 * unsubscribe from. iPhones and computers get an .ics file from the Worker, Android a Google Calendar link.
 * Times are "floating" (no time zone), so 19:00 means 19:00 wherever the phone is.
 */
export interface Reminder {
  /** First day and last day, yyyy-mm-dd. */
  from: string
  until: string
  /** hh:mm, 24-hour. */
  time: string
}

const TITLE = 'Tuxie: 90 seconds of B2 First'
const MINUTES = 5
const day = (iso: string) => iso.replaceAll('-', '')
const isDay = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))
const isTime = (s: string | null): s is string => !!s && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)

const start = (r: Reminder) => `${day(r.from)}T${r.time.replace(':', '')}00`
const rule = (r: Reminder) => `RRULE:FREQ=DAILY;UNTIL=${day(r.until)}T235959`
const link = (origin: string) => `${origin}/?src=reminder`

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
    rule(r),
    `SUMMARY:${TITLE}`,
    `DESCRIPTION:${link(origin)}`,
    `URL:${link(origin)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${TITLE}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export function googleUrl(r: Reminder, origin: string): string {
  const [h, m] = r.time.split(':').map(Number)
  // Clamped to the same day: a reminder at 23:58 just ends at 23:59.
  const end = Math.min(h * 60 + m + MINUTES, 23 * 60 + 59)
  const pad = (n: number) => String(n).padStart(2, '0')
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: TITLE,
    details: link(origin),
    dates: `${start(r)}/${day(r.from)}T${pad(Math.floor(end / 60))}${pad(end % 60)}00`,
    recur: rule(r),
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

/** GET /api/reminder?from=…&until=…&time=… → the calendar file. */
export function reminderResponse(url: URL): Response {
  const from = url.searchParams.get('from')
  const until = url.searchParams.get('until')
  const time = url.searchParams.get('time')
  if (!isDay(from) || !isDay(until) || !isTime(time) || until < from) return new Response('Bad reminder', { status: 400 })
  return new Response(icsFor({ from, until, time }, url.origin), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="tuxie-reminder.ics"',
      'Cache-Control': 'no-store',
    },
  })
}
