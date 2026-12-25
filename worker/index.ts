// Cloudflare Worker for Tuxie: serves the built app (dist/) as static assets,
// answers POST /api/waitlist and counts anonymous funnel events at POST /api/event.
// Config: wrangler.jsonc. Deploy: npm run deploy.
import { joinWaitlist, type WaitlistConfig } from '../api/waitlist.ts'
import { reminderResponse } from '../src/reminder.ts'
import { eventPoint, parseEvent, sourceFor } from './events.ts'

export interface Env extends WaitlistConfig {
  ASSETS: { fetch(request: Request): Promise<Response> }
  /** Workers Analytics Engine dataset: anonymous counts, no IDs, no IPs. */
  EVENTS?: { writeDataPoint(point: { blobs?: string[]; doubles?: number[]; indexes?: string[] }): void }
  /** Workers rate limiter for sign-ups, keyed per IP in memory only. */
  SIGNUP_LIMIT?: { limit(options: { key: string }): Promise<{ success: boolean }> }
}

const country = (request: Request) => (request as Request & { cf?: { country?: string } }).cf?.country ?? ''

/** The visit's channel (?src=) the app sends with a sign-up, cleaned like event sources; '' if missing. */
async function signupChannel(request: Request): Promise<string> {
  const body = (await request.json().catch(() => null)) as { channel?: unknown } | null
  return parseEvent(JSON.stringify({ e: 'signup', src: body?.channel }))?.source ?? ''
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname, hostname } = new URL(request.url)

    if (pathname === '/api/reminder') return reminderResponse(new URL(request.url))

    if (pathname === '/api/event') {
      if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } })
      const event = parseEvent(await request.text().catch(() => ''))
      if (event) env.EVENTS?.writeDataPoint(eventPoint({ ...event, source: sourceFor(event.source, hostname) }, country(request)))
      return new Response(null, { status: 204 })
    }

    if (pathname === '/api/waitlist') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } })
      const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
      if (env.SIGNUP_LIMIT && !(await env.SIGNUP_LIMIT.limit({ key: ip })).success)
        return Response.json({ error: 'Too many tries. Please wait a minute.' }, { status: 429 })
      const channel = await signupChannel(request.clone())
      const res = await joinWaitlist(request, env)
      if (res.ok) env.EVENTS?.writeDataPoint(eventPoint({ name: 'signup', source: sourceFor(channel, hostname) }, country(request)))
      return res
    }

    return env.ASSETS.fetch(request)
  },
}
