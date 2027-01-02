import { useState } from 'react'
import { loadConsent, setConsent } from './posthog'
import { isTeam } from './track'
import { Tuxie } from './Tuxie'

/**
 * The one consent question, asked once after a finished round, below "Another 5" so it never stands between
 * the player and the next round. Only players aged 16 or over can say yes, and the yes button says so, which keeps
 * it one tap; nobody is asked for a birthday and a no never says why. A yes turns on session replay and links rounds across days (src/posthog.ts).
 */
export function ConsentAsk() {
  const [answer, setAnswer] = useState(loadConsent)
  const [justAnswered, setJustAnswered] = useState(false)
  if (isTeam() && !import.meta.env.DEV) return null
  // Withdrawing is one tap too (GDPR Art. 7(3)): a quiet line while watching is on.
  if (answer === 'yes' && !justAnswered)
    return (
      <p className="consent-on">
        Tuxie is watching your taps to improve.{' '}
        <button className="link" onClick={() => { setConsent('no'); setAnswer('no') }}>
          Stop
        </button>
      </p>
    )
  if (answer && !justAnswered) return null
  const pick = (a: 'yes' | 'no') => {
    setConsent(a)
    setAnswer(a)
    setJustAnswered(true)
  }
  return (
    <section className="consent-ask" aria-live="polite">
      <Tuxie mood={answer === 'yes' ? 'cheer' : 'happy'} size={52} className="consent-tux" />
      {answer ? (
        <p>{answer === 'yes' ? 'Thanks! That helps me pick better sentences.' : 'No problem. Keep playing!'}</p>
      ) : (
        <>
          <p>
            <b>Can I watch how you play?</b> I'd record your screen while you play here (never your name or email) to pick
            better sentences. Only if you're 16 or older. <a href="/privacy.html#recording">Details</a>
          </p>
          <div className="consent-btns">
            <button className="ghost" onClick={() => pick('yes')}>
              Sure, I'm 16+
            </button>
            <button className="ghost quiet" onClick={() => pick('no')}>
              No thanks
            </button>
          </div>
        </>
      )}
    </section>
  )
}
