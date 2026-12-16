// Cloudflare Worker for Tuxie: serves the built app (dist/) as static assets
// and answers POST /api/waitlist. Config: wrangler.jsonc. Deploy: npm run deploy.
import { joinWaitlist, type WaitlistConfig } from '../api/waitlist.ts'

export interface Env extends WaitlistConfig {
  ASSETS: { fetch(request: Request): Promise<Response> }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === '/api/waitlist') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } })
      return joinWaitlist(request, env)
    }
    return env.ASSETS.fetch(request)
  },
}
