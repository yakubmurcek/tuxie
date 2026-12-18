import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'

const Body = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  noticeVersion: z.string().min(1).max(32),
  source: z.string().max(40).optional(),
})

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

export interface WaitlistConfig {
  SUPABASE_URL?: string
  SUPABASE_ANON_KEY?: string
}

/** POST /api/waitlist (dev server and Node): reads the database config from process.env. */
export function POST(request: Request): Promise<Response> {
  return joinWaitlist(request, process.env)
}

/** Stores one email with the privacy-notice version the person saw. Shared by the dev server and the Cloudflare Worker. */
export async function joinWaitlist(request: Request, config: WaitlistConfig): Promise<Response> {
  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return json(400, { error: 'Please enter a valid email address.' })

  const url = config.SUPABASE_URL
  const key = config.SUPABASE_ANON_KEY
  if (!url || !key) {
    console.error('waitlist: SUPABASE_URL / SUPABASE_ANON_KEY not set')
    return json(503, { error: 'Sign-ups open soon. Please try again later.' })
  }

  const db = createClient(url, key, { auth: { persistSession: false } })
  const { error } = await db.rpc('tuxie_waitlist_join', {
    p_email: parsed.data.email,
    p_notice_version: parsed.data.noticeVersion,
    p_source: parsed.data.source ?? 'web',
  })
  if (error) {
    console.error('waitlist: insert failed', error.message)
    return json(500, { error: 'Something went wrong. Please try again.' })
  }
  return json(200, { ok: true })
}
