import { describe, expect, it } from 'vitest'
import { googleUrl, icsFor, icsUrl, nextTime, reminderResponse, wayOut } from './reminder'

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
  it('reminds once, names what waits and carries the place after the #', async () => {
    const once = { from: '2027-01-06', until: '2027-01-06', time: '18:20', missed: 2, tip: true, back: `1767600000.1.2${'.past-vs-perfect-01'.repeat(5)}` }
    const ics = await reminderResponse(new URL(icsUrl(once, 'https://t.example'))).text()
    expect(ics).not.toContain('RRULE')
    expect(ics).toContain('SUMMARY:Tuxie: 2 missed rules and a secret exam tip\r\n')
    for (const line of ics.split('\r\n')) expect(line.length).toBeLessThanOrEqual(75)
    expect(ics.replaceAll('\r\n ', '')).toContain(`URL:https://t.example/?src=reminder#back=${once.back}\r\n`)
    const q = new URL(googleUrl(once, 'https://t.example')).searchParams
    expect(q.has('recur')).toBe(false)
    expect(q.get('details')).toBe(`https://t.example/?src=reminder#back=${once.back}`)
    expect(reminderResponse(new URL('https://t.example/api/reminder?from=2027-01-06&until=2027-01-06&time=18:00&back=a%0D%0AX:1')).status).toBe(400)
  })
  it('finds the way out of apps that cannot add to a calendar', () => {
    const url = 'https://t.example/api/reminder?time=18:00'
    expect(wayOut(url, 'iPhone Safari/604.1')).toBeNull()
    expect(wayOut(url, 'iPhone [FBAN/FBIOS;FBAV/500]')).toBe(`x-safari-${url}`)
    expect(wayOut(url, 'iPhone Instagram 400.0')).toBe(`instagram://extbrowser/?url=${encodeURIComponent(url)}`)
    expect(wayOut(url, 'iPhone musical_ly_39')).toBe('')
    expect(wayOut(url, 'Linux; Android 16; wv [FB_IAB/FB4A;FBAV/500]')).toBe('intent://t.example/api/reminder?time=18:00#Intent;scheme=https;end')
  })
  it('picks the same time tomorrow, never at night', () => {
    const at = (h: number, m: number) => nextTime(new Date(2027, 0, 5, h, m))
    expect([at(18, 23), at(0, 30), at(23, 10)]).toEqual(['18:20', '07:00', '21:30'])
  })
})
