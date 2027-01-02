import { useState, type ReactNode } from 'react'
import { googleUrl, icsUrl, wayOut, type Reminder } from './reminder'
import { track } from './track'

/** How long an app's browser gets to hand over to the real one before we show the link instead. */
const HANDOVER_MS = 1500

/** Puts a reminder in the player's own calendar, also from inside Facebook's or Instagram's browser. */
export function Remind({ reminder, wide, children }: { reminder: () => Reminder; wide?: boolean; children: ReactNode }) {
  /** Shown to copy by hand when the app's browser won't open a real one. */
  const [link, setLink] = useState('')
  const remind = () => {
    track('reminder')
    const android = /android/i.test(navigator.userAgent)
    const url = (android ? googleUrl : icsUrl)(reminder(), location.origin)
    const out = wayOut(url, navigator.userAgent)
    if (out === null) {
      if (android) window.open(url, '_blank', 'noopener')
      else location.assign(url)
      return
    }
    if (!out) return setLink(url)
    // Facebook on iPhone lets go only of a new window; the others only of a plain link.
    if (out.startsWith('x-safari-')) window.open(out, '_blank')
    else location.assign(out)
    setTimeout(() => document.visibilityState === 'visible' && setLink(url), HANDOVER_MS)
  }
  return (
    <>
      <button className={wide ? 'ghost wide' : 'ghost'} onClick={remind}>
        {children}
      </button>
      {link && (
        <label className="remind-link" role="status">
          Nothing opened? Paste this in your browser:
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  )
}
