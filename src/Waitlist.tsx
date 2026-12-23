import { useState } from 'react'
import { visitSource } from './track'
import { Tuxie } from './Tuxie'

/** Version of the notice shown next to the form; stored with each sign-up as proof of what they agreed to. */
export const NOTICE_VERSION = '2026-12-23.1'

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
        <p>We'll write when there's something new to practise.</p>
      </div>
    )

  return (
    <form className="waitlist" onSubmit={submit}>
      <Tuxie mood="happy" size={56} className="wl-tux" />
      <span className="wl-kicker">Free</span>
      <b>Hear about new topics first</b>
      <p>A short email when new B2 First practice lands in Tuxie. Nothing daily, nothing else.</p>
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
        Only Tuxie news. Unsubscribe any time. <a href="/privacy.html">Privacy</a>
      </small>
    </form>
  )
}
