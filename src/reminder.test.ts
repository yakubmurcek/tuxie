import { describe, expect, it } from 'vitest'
import { googleUrl, icsFor, reminderResponse } from './reminder'

const r = { from: '2027-01-05', until: '2027-02-13', time: '18:00' }

describe('calendar reminder', () => {
  it('repeats daily in local time until the last day, with an alert and a counted link', () => {
    const ics = icsFor(r, 'https://t.example', new Date('2027-01-05T09:00:00Z'))
    expect(ics).toContain('DTSTART:20270105T180000\r\n')
    expect(ics).toContain('RRULE:FREQ=DAILY;UNTIL=20270213T235959\r\n')
    expect(ics).toContain('BEGIN:VALARM')
    expect(ics).toContain('URL:https://t.example/?src=reminder')
    expect(ics).toContain('DTSTAMP:20270105T090000Z')
  })
  it('builds the same reminder for Google Calendar', () => {
    const q = new URL(googleUrl({ ...r, time: '23:58' }, 'https://t.example')).searchParams
    expect(q.get('dates')).toBe('20270105T235800/20270105T235900')
    expect(q.get('recur')).toBe('RRULE:FREQ=DAILY;UNTIL=20270213T235959')
  })
  it('serves a calendar file and refuses junk', async () => {
    const get = (q: string) => reminderResponse(new URL(`https://t.example/api/reminder?${q}`))
    const ok = get('from=2027-01-05&until=2027-02-13&time=18:00')
    expect(ok.headers.get('content-type')).toContain('text/calendar')
    expect(await ok.text()).toMatch(/^BEGIN:VCALENDAR/)
    for (const bad of ['', 'from=2027-01-05&until=2027-01-01&time=18:00', 'from=2027-01-05&until=2027-02-13&time=25:00', 'from=x%0D%0AURL:evil&until=2027-02-13&time=18:00'])
      expect(get(bad).status).toBe(400)
  })
})
