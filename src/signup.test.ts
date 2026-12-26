import { describe, expect, it } from 'vitest'
import { sendSignup } from './signup'

const signup = { email: 'a@example.com', noticeVersion: 'v', source: 'test', channel: '' }
const answers = (res: Response) => (async () => res) as typeof fetch

describe('sendSignup', () => {
  it('is null when stored', async () => expect(await sendSignup(signup, answers(Response.json({ ok: true })))).toBeNull())
  it("passes on the server's own words", async () =>
    expect(await sendSignup(signup, answers(Response.json({ error: 'Too many tries. Please wait a minute.' }, { status: 429 })))).toBe('Too many tries. Please wait a minute.'))
  it('has words for an error page that is not JSON', async () =>
    expect(await sendSignup(signup, answers(new Response('<h1>Bad gateway</h1>', { status: 502 })))).toBe('Something went wrong. Please try again.'))
  it("never shows the browser's own error text", async () => {
    const offline = (async () => { throw new TypeError('Failed to fetch') }) as typeof fetch
    expect(await sendSignup(signup, offline)).toMatch(/^That didn't go through/)
  })
  it('gives up on a server that never answers', async () => {
    const silent = ((_: string, init: RequestInit) =>
      new Promise((_ok, fail) => init.signal!.addEventListener('abort', () => fail(init.signal!.reason)))) as typeof fetch
    expect(await sendSignup(signup, silent, 10)).toMatch(/^That didn't go through/)
  })
})
