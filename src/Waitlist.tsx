import { useState } from 'react'
import { visitSource } from './track'
import { Tuxie } from './Tuxie'

/** Version of the notice shown next to the form; stored with each sign-up as proof of what they agreed to. */
export const NOTICE_VERSION = '2026-12-16.2'

type State = 'idle' | 'sending' | 'done' | 'error'

export function Waitlist() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>('idle')
  const [message, setMessage] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('sending')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, noticeVersion: NOTICE_VERSION, source: 'round-summary', channel: visitSource() }),
      })
      const body = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.')
      setState('done')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setState('error')
    }
  }

  if (state === 'done')
    return (
      <div className="waitlist done">
        <Tuxie mood="cheer" size={56} className="wl-tux" />
        <b>You're on the list.</b>
        <p>You'll get the first drills as soon as they start.</p>
      </div>
    )

  return (
    <form className="waitlist" onSubmit={submit}>
      <Tuxie mood="happy" size={56} className="wl-tux" />
      <span className="wl-kicker">Early access · free</span>
      <b>A B2 First drill every morning</b>
      <p>We're launching a 5-sentence drill by email, every day until your exam. Join now to get it first. Cheaper than paying for the exam twice.</p>
      <div className="row">
        <input
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="primary" disabled={state === 'sending'}>
          {state === 'sending' ? '…' : 'Join'}
        </button>
      </div>
      {state === 'error' && <p className="err">{message}</p>}
      <small>
        Only Tuxie drills and news. Unsubscribe any time. <a href="/privacy.html">Privacy</a>
      </small>
    </form>
  )
}
