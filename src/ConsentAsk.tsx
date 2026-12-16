import { useState } from 'react'
import { loadConsent, setConsent } from './posthog'
import { Tuxie } from './Tuxie'

/**
 * The one consent question, asked once after a finished round, below "Another 5" so it never stands between
 * the player and the next round. A yes turns on session replay and links rounds across days (src/posthog.ts).
 */
export function ConsentAsk() {
  const [answer, setAnswer] = useState(loadConsent)
  const [justAnswered, setJustAnswered] = useState(false)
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
            <b>Can I watch how you play?</b> I'd see your taps, never your name. It helps me pick better sentences.
          </p>
          <div className="consent-btns">
            <button className="ghost" onClick={() => pick('yes')}>
              Sure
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
