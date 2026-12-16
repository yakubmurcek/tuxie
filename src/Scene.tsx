import type { ReactNode } from 'react'

type Kind = 'chat' | 'slack' | 'email' | 'spoken'

export interface SceneInfo {
  kind: Kind
  /** Who it's for or where it's said: "Flatmate", "#team", "Landlord", "Job interview". */
  who: string
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Turn an item's context ("Text to a flatmate", "Email to a landlord") into how it is drawn. */
export function sceneOf(context: string): SceneInfo {
  const c = context.toLowerCase()
  const target = c.match(/(?:to|with|about) (?:a |an |the |my )?(.+)$/)?.[1]
  const who = target ? cap(target) : cap(c)
  if (c.includes('slack')) return { kind: 'slack', who: '#team' }
  if (c.includes('email')) return { kind: 'email', who: target ? who : cap(c.replace(/ ?email/, '').trim() || 'reception') }
  if (/interview|complaint|said|spoken|call/.test(c)) return { kind: 'spoken', who: cap(context) }
  return { kind: 'chat', who }
}

const AVATARS: Record<string, string> = {
  friend: '🙂', flatmate: '🏠', colleague: '💼', coworker: '💼', neighbour: '🏡', landlord: '🔑',
  'gym buddy': '🏋️', 'gym friend': '🏋️', team: '👥', 'group chat': '👥', trip: '✈️', airport: '✈️', travel: '✈️',
}
const avatarFor = (who: string) => {
  const w = who.toLowerCase()
  return Object.entries(AVATARS).find(([k]) => w.includes(k))?.[1] ?? '💬'
}

/**
 * Draws the sentence where it would really appear: a phone chat, a Slack message, an email
 * or something said out loud. Replaces a plain "Text to a friend" label.
 */
export function Scene({ context, children }: { context: string; children: ReactNode }) {
  const s = sceneOf(context)

  if (s.kind === 'email')
    return (
      <div className="scene email">
        <div className="email-head">
          <span>✉️ New email</span>
          <span>
            To: <b>{s.who}</b>
          </span>
        </div>
        <div className="email-body">{children}</div>
      </div>
    )

  if (s.kind === 'slack')
    return (
      <div className="scene slack">
        <div className="slack-head"># team · work chat</div>
        <div className="slack-msg">
          <span className="slack-avatar">Y</span>
          <div>
            <span className="slack-name">
              You <small>9:41</small>
            </span>
            {children}
          </div>
        </div>
      </div>
    )

  if (s.kind === 'spoken')
    return (
      <div className="scene spoken">
        <div className="spoken-head">🎙️ {s.who}</div>
        <div className="spoken-bubble">{children}</div>
      </div>
    )

  return (
    <div className="scene chat">
      <div className="chat-head">
        <span className="chat-avatar">{avatarFor(s.who)}</span>
        <b>{s.who}</b>
      </div>
      <div className="chat-bubble">{children}</div>
    </div>
  )
}
