import { Icon } from './Icons'
import { BANK } from './items/bank'
import { packPlace } from './carry'
import { dueRepeats, localDay, type Progress } from './progress'
import { Remind } from './Remind'
import { missedRules, nextTime } from './reminder'
import { secretToday, secretTomorrow, tomorrow, type TipRow } from './secrets'
import { countWords } from './transform'
import { Tuxie } from './Tuxie'

/** Today's secret exam tip, open: the thing that was promised yesterday. */
export function SecretCard({ progress }: { progress: Progress }) {
  const secret = secretToday(progress)
  if (!secret) return null
  return (
    <section className="card secret">
      <div className="secret-head">
        <span className="tag">Your secret exam tip</span>
        <Tuxie mood="happy" size={44} />
      </div>
      <h2>{secret.title}</h2>
      <ul className="tip-rows">
        {secret.rows.map((r, n) => (
          <li key={r.text} className={r.tone} style={{ '--n': n } as React.CSSProperties}>
            <TipText row={r} />
            <b>{r.verdict}</b>
          </li>
        ))}
      </ul>
      {secret.note && <p>{secret.note}</p>}
      <small>
        <a href={secret.url} target="_blank" rel="noreferrer">
          {secret.source}
        </a>
      </small>
    </section>
  )
}

function TipText({ row }: { row: TipRow }) {
  const { text, limit } = row
  if (!limit) return <span>{text.split('*').map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</span>
  const words = text.split(' ')
  return (
    <span className="tip-words">
      {words.map((w, i) => (
        <i key={i} className={countWords(words.slice(0, i + 1).join(' ')) > limit ? 'over' : ''}>
          {w}{' '}
        </i>
      ))}
    </span>
  )
}

/** What waits for the player tomorrow: their missed rules, and a locked tip. Nothing is lost by coming later. */
export function TomorrowCard({ progress }: { progress: Progress }) {
  const back = dueRepeats(BANK, progress, tomorrow())
  const secret = secretTomorrow(progress)
  if (!back.length && !secret) return null
  return (
    <section className="card tomorrow">
      <h2>Waiting for you tomorrow</h2>
      {back.length > 0 && (
        <p>
          <Icon name="again" size={20} />
          <span>
            <b>{missedRules(back.length)}</b>
          </span>
        </p>
      )}
      {secret && (
        <p>
          <Icon name="lock" size={20} />
          <span>
            <b>A secret exam tip</b>
            {secret.teaser.charAt(0).toUpperCase() + secret.teaser.slice(1)}
          </span>
        </p>
      )}
    </section>
  )
}

/** One tap puts tomorrow in the player's own calendar, at the time they play today. */
export function RemindTomorrow({ progress }: { progress: Progress }) {
  const time = nextTime()
  const day = localDay(tomorrow())
  const reminder = () => ({
    from: day,
    until: day,
    time,
    missed: dueRepeats(BANK, progress, tomorrow()).length,
    tip: !!secretTomorrow(progress),
    back: packPlace(progress),
  })
  return (
    <Remind wide reminder={reminder}>
      <Icon name="bell" size={20} /> Remind me tomorrow at {time}
    </Remind>
  )
}
