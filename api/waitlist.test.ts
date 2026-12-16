import { describe, expect, it } from 'vitest'
import { POST } from './waitlist.ts'

const req = (body: unknown) =>
  new Request('http://x/api/waitlist', { method: 'POST', body: JSON.stringify(body) })

describe('POST /api/waitlist', () => {
  it('rejects a bad email', async () => {
    const res = await POST(req({ email: 'nope', noticeVersion: '1' }))
    expect(res.status).toBe(400)
  })
  it('says sign-ups are not open when the database is not configured', async () => {
    delete process.env.SUPABASE_URL
    const res = await POST(req({ email: 'a@b.co', noticeVersion: '1' }))
    expect(res.status).toBe(503)
  })
})
