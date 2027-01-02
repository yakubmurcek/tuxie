import { Icon } from './Icons'
import { BANK } from './items/bank'
import { POINTS } from './items/points'
import { dueRepeats, type Progress } from './progress'
import { secretToday, secretTomorrow, tomorrow } from './secrets'

export const rules = (n: number) => `${n} ${n === 1 ? 'rule' : 'rules'}`

/** Today's secret exam tip, open: the thing that was promised yesterday. */
export function SecretCard({ progress }: { progress: Progress }) {
  const secret = secretToday(progress)
  if (!secret) return null
  return (
    <section className="card secret">
      <span className="tag">Your secret exam tip</span>
      <h2>{secret.title}</h2>
      <p>{secret.text}</p>
      <small>
        Source:{' '}
        <a href={secret.url} target="_blank" rel="noreferrer">
          {secret.source}
        </a>
      </small>
    </section>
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
            <b>{rules(back.length)} you missed {back.length === 1 ? 'comes' : 'come'} back</b>
            {back.map((i) => POINTS[i.point]).join(' · ')}
          </span>
        </p>
      )}
      {secret && (
        <p>
          <Icon name="lock" size={20} />
          <span>
            <b>A secret exam tip opens</b>
            {secret.teaser}
          </span>
        </p>
      )}
    </section>
  )
}
