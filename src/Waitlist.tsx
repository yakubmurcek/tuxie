import { useState } from 'react'
import { forgetJoined, hasJoined, rememberJoined, sendSignup } from './signup'
import { visitSource } from './track'
import { Tuxie } from './Tuxie'

/** Version of the notice shown next to the form; stored with each sign-up as proof of what they agreed to. */
export const NOTICE_VERSION = '2027-01-02.3'

type State = 'idle' | 'sending' | 'done' | 'error'

export function Waitlist() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>(() => (hasJoined() ? 'done' : 'idle'))
  const [message, setMessage] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('sending')
    const error = await sendSignup({ email, noticeVersion: NOTICE_VERSION, source: 'round-summary', channel: visitSource() })
    if (error) {
      setMessage(error)
      setState('error')
      return
    }
    rememberJoined()
    setState('done')
  }

  if (state === 'done')
    return (
      <div className="waitlist done" role="status">
        <Tuxie mood="cheer" size={56} className="wl-tux" />
        <b>You're on the list.</b>
        <p>We'll write when there's something new to practise.</p>
        <button type="button" className="wl-again" onClick={() => { forgetJoined(); setEmail(''); setState('idle') }}>
          Use another email
        </button>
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
          {state === 'sending' ? 'Joining…' : 'Join'}
        </button>
      </div>
      {state === 'error' && <p className="err" role="alert">{message}</p>}
      <small>
        For ages 16 and over. Only Tuxie news. Unsubscribe any time. <a href="/privacy.html">Privacy</a>
      </small>
    </form>
  )
}
