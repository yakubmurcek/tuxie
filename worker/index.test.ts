import { describe, expect, it } from 'vitest'
import worker, { type Env } from './index.ts'

const assets = { fetch: async () => new Response('app') }
const env: Env = { ASSETS: assets }

describe('worker routing', () => {
  it('serves the app for normal pages', async () => {
    const res = await worker.fetch(new Request('https://tuxie.test/'), env)
    expect(await res.text()).toBe('app')
  })

  it('only accepts POST on the waitlist API', async () => {
    const res = await worker.fetch(new Request('https://tuxie.test/api/waitlist'), env)
    expect(res.status).toBe(405)
  })

  it('rejects a bad email before touching the database', async () => {
    const req = new Request('https://tuxie.test/api/waitlist', {
      method: 'POST',
      body: JSON.stringify({ email: 'nope', noticeVersion: 'v' }),
    })
    expect((await worker.fetch(req, env)).status).toBe(400)
  })

  it('says sign-ups open soon when the database is not configured', async () => {
    const req = new Request('https://tuxie.test/api/waitlist', {
      method: 'POST',
      body: JSON.stringify({ email: 'a@b.co', noticeVersion: 'v' }),
    })
    expect((await worker.fetch(req, env)).status).toBe(503)
  })
})
