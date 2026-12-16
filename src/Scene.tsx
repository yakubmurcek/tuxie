import type { ReactNode } from 'react'
import { Icon } from './Icons'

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

/** A contact photo stand-in: the first letter of who it is, as phones do without a photo. */
const initial = (who: string) => who.replace(/^#/, '').charAt(0).toUpperCase()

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
          <span>
            <Icon name="mail" size={16} /> New email
          </span>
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
        <div className="spoken-head">
          <Icon name="mic" size={16} /> {s.who}
        </div>
        <div className="spoken-bubble">{children}</div>
      </div>
    )

  return (
    <div className="scene chat">
      <div className="chat-head">
        <span className="chat-avatar">{initial(s.who)}</span>
        <b>{s.who}</b>
      </div>
      <div className="chat-bubble">{children}</div>
    </div>
  )
}

/** A neutral subject line by recipient (items have none; never built from the sentence itself). */
function subjectFor(who: string) {
  const w = who.toLowerCase()
  if (w.includes('landlord')) return 'Our flat'
  if (w.includes('members')) return 'News for members'
  if (w.includes('gym')) return 'Membership'
  if (w.includes('hotel')) return 'Booking'
  return 'Quick update'
}

/**
 * The ?look= variants draw each setting so it reads as the real thing at a glance: a phone
 * messaging screen, a team-chat window, an email being written, or a line said across a desk or
 * a shop counter. Decorative chrome is hidden from screen readers; the sentence stays readable.
 */
export function RichScene({ context, children }: { context: string; children: ReactNode }) {
  const s = sceneOf(context)

  if (s.kind === 'email')
    return (
      <div className="rs rs-mail">
        <div className="rs-mail-bar" aria-hidden>
          <Icon name="cross" size={18} />
          <b>New message</b>
          <span className="rs-send-btn">
            <Icon name="send" size={16} />
          </span>
        </div>
        <div className="rs-field">
          <span>To</span>
          <span className="rs-chip">
            <span className="rs-avatar xs" aria-hidden>
              {initial(s.who)}
            </span>
            {s.who}
          </span>
        </div>
        <div className="rs-field">
          <span>Subject</span>
          <b>{subjectFor(s.who)}</b>
        </div>
        <div className="rs-mail-body">{children}</div>
        <div className="rs-mail-tools" aria-hidden>
          <Icon name="clip" size={18} />
          <Icon name="more" size={18} />
        </div>
      </div>
    )

  if (s.kind === 'slack')
    return (
      <div className="rs rs-team">
        <div className="rs-titlebar" aria-hidden>
          <i />
          <i />
          <i />
          <span>Team chat</span>
        </div>
        <div className="rs-team-body">
          <div className="rs-rail" aria-hidden>
            <span className="rs-ws">T</span>
            <span className="on">
              <Icon name="hash" size={16} />
            </span>
            <span>
              <Icon name="hash" size={16} />
            </span>
            <span>
              <Icon name="smile" size={16} />
            </span>
          </div>
          <div className="rs-channel">
            <div className="rs-channel-head">
              <b>
                <Icon name="hash" size={14} />
                team
              </b>
              <small>8 members</small>
            </div>
            <div className="rs-msg">
              <span className="rs-avatar sq" aria-hidden>
                Y
              </span>
              <div>
                <span className="rs-name">
                  You <small>9:41</small>
                </span>
                {children}
              </div>
            </div>
            <div className="rs-compose" aria-hidden>
              <span>Message #team</span>
              <Icon name="send" size={16} />
            </div>
          </div>
        </div>
      </div>
    )

  if (s.kind === 'spoken') {
    const interview = /interview/i.test(context)
    return (
      <div className={`rs rs-spoken ${interview ? 'interview' : 'shop'}`}>
        <div className="rs-room" aria-hidden>
          <Listener interview={interview} />
          <span className="rs-plate">{interview ? 'Interviewer' : 'Shop assistant'}</span>
        </div>
        <div className="rs-you">
          <span className="rs-you-tag" aria-hidden>
            <Icon name="mic" size={14} /> You say
          </span>
          <div className="rs-said">{children}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="rs rs-phone">
      <div className="rs-status" aria-hidden>
        <b>9:41</b>
        <span className="rs-bars">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="rs-phone-head">
        <Icon name="back" size={20} />
        <span className="rs-avatar" aria-hidden>
          {initial(s.who)}
        </span>
        <span className="rs-who">
          <b>{s.who}</b>
          <small aria-hidden>online</small>
        </span>
      </div>
      <div className="rs-thread">
        <span className="rs-day" aria-hidden>
          Today
        </span>
        <div className="rs-out">{children}</div>
        <span className="rs-receipt" aria-hidden>
          Delivered
        </span>
      </div>
      <div className="rs-compose" aria-hidden>
        <span>Message</span>
        <span className="rs-send">
          <Icon name="send" size={16} />
        </span>
      </div>
    </div>
  )
}

/** The person you are talking to, across an interview desk or a shop counter. */
function Listener({ interview }: { interview: boolean }) {
  return (
    <svg className="rs-listener" viewBox="0 0 320 128" preserveAspectRatio="xMidYMax meet" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {interview ? (
        <>
          {/* window and wall clock behind the interviewer */}
          <rect className="ill-tint" x="18" y="14" width="64" height="52" rx="6" />
          <path className="ill-line" d="M50 14v52M18 40h64" />
          <circle className="ill-paper ill-line" cx="270" cy="34" r="16" />
          <path className="ill-line" d="M270 25v9l6 4" />
        </>
      ) : (
        <>
          {/* shelves of shoe boxes behind the counter */}
          <path className="ill-line" d="M14 34h80M14 66h80M226 34h80M226 66h80" />
          <rect className="ill-tint ill-line" x="20" y="44" width="30" height="22" rx="3" />
          <rect className="ill-paper ill-line" x="56" y="50" width="30" height="16" rx="3" />
          <rect className="ill-paper ill-line" x="234" y="12" width="28" height="22" rx="3" />
          <rect className="ill-tint ill-line" x="268" y="44" width="32" height="22" rx="3" />
        </>
      )}
      {/* the person */}
      <path className="ill-brand" d="M118 128c0-30 18-46 42-46s42 16 42 46z" />
      <path className="ill-paper" d="M148 84l12 14 12-14z" />
      <circle className="ill-paper ill-line" cx="160" cy="54" r="22" />
      <path className="ill-ink" d="M138 52c0-16 10-24 22-24s22 8 22 22c-6-8-16-10-26-8-8 2-14 6-18 10z" />
      <circle className="ill-dot" cx="152" cy="58" r="2.4" />
      <circle className="ill-dot" cx="168" cy="58" r="2.4" />
      <path className="ill-line" d="M154 67q6 4 12 0" />
      {/* desk or counter in front */}
      <rect className="ill-desk" x="0" y="104" width="320" height="24" />
      {interview ? (
        <>
          <path className="ill-paper ill-line" d="M62 104l8-26h44l-8 26z" />
          <path className="ill-paper ill-line" d="M236 104v-14h20v14M256 94h5a4 4 0 0 1 0 8h-5" />
        </>
      ) : (
        <>
          <rect className="ill-paper ill-line" x="226" y="80" width="46" height="24" rx="4" />
          <rect className="ill-tint" x="234" y="86" width="30" height="8" rx="2" />
          <path className="ill-paper ill-line" d="M50 104l6-14h40l6 14z" />
        </>
      )}
    </svg>
  )
}
