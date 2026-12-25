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

describe('event sources', () => {
  const capture = () => {
    const points: { blobs?: string[] }[] = []
    return { points, env: { ASSETS: assets, EVENTS: { writeDataPoint: (p: { blobs?: string[] }) => void points.push(p) } } as Env }
  }
  const post = (host: string, src: string) =>
    new Request(`https://${host}/api/event`, { method: 'POST', body: JSON.stringify({ e: 'visit', src }) })

  it('keeps the channel on production', async () => {
    const { points, env } = capture()
    await worker.fetch(post('tuxie.jakubmurcek-com.workers.dev', 'tiktok'), env)
    await worker.fetch(post('tuxie.jakubmurcek.com', 'cz-ucitele'), env)
    expect(points.map((p) => p.blobs?.[1])).toEqual(['tiktok', 'cz-ucitele'])
  })

  it('tags every preview link as friends, so testers never count as strangers', async () => {
    const { points, env } = capture()
    await worker.fetch(post('friends-tuxie.jakubmurcek-com.workers.dev', 'tiktok'), env)
    await worker.fetch(post('a1b2c3d4-tuxie.jakubmurcek-com.workers.dev', ''), env)
    expect(points.map((p) => p.blobs?.[1])).toEqual(['friends', 'friends'])
  })

  it('keeps team visits as team everywhere', async () => {
    const { points, env } = capture()
    await worker.fetch(post('friends-tuxie.jakubmurcek-com.workers.dev', 'team'), env)
    expect(points[0].blobs?.[1]).toBe('team')
  })
})
