import { useState } from 'react'
import { Icon } from './Icons'
import type { Item } from './items/types'
import { setLink, share } from './links'
import { track } from './track'

/** Sends a friend the same sentences to beat: a link that opens straight into them. */
export function ShareRound({ items, score }: { items: Item[]; score: number }) {
  const [note, setNote] = useState('')
  /** Shown to copy by hand when the browser can neither share nor copy (some in-app browsers). */
  const [link, setLinkShown] = useState('')
  const send = async () => {
    const text = `I got ${score}/${items.length} on these B2 First grammar slips. Same ${items.length} sentences, can you beat me?`
    const url = setLink(location.origin, items, score)
    const how = await share(text, url)
    setLinkShown(how === 'failed' ? url : '')
    if (how === 'shared' || how === 'copied') track('share')
    setNote(how === 'copied' ? 'Link copied. Paste it to a friend.' : how === 'failed' ? 'Copy this link and send it to a friend:' : '')
  }
  return (
    <div className="share">
      <button className="ghost wide" onClick={() => void send()}>
        <Icon name="share" size={20} /> Challenge a friend
      </button>
      {note && <p role="status">{note}</p>}
      {link && <input readOnly value={link} aria-label="Link for your friend" onFocus={(e) => e.target.select()} />}
    </div>
  )
}
