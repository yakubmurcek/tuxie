import { ConsentAsk } from './ConsentAsk'
import { useEffect } from 'react'
import { closesMoment, examLine, type Interlude } from './coach'
import { Bubble, Guide } from './Guide'
import { Icon } from './Icons'
import { ExamCard } from './Exam'
import { POINTS } from './items/points'
import type { Item, PatternId } from './items/types'
import { lineFor, summaryMoment } from './lines'
import { PATTERN_NAMES, type Progress } from './progress'
import { Plan } from './Plan'
import { BlindSpots, CountUp } from './Results'
import { ShareRound } from './ShareRound'
import type { Pose } from './Tuxie'
import { Waitlist } from './Waitlist'

const MOMENT_POSE: Record<Interlude['kind'], Pose> = { tip: 'point', halfway: 'jump', slump: 'watch' }
const AUTO_CLOSE_MS = 3600

/**
 * Tuxie steps in between two sentences: an exam tip, the halfway beat, or a word after two misses.
 * One tap anywhere closes it; tips and halfway also close by themselves so the round keeps moving.
 */
export function CoachMoment({ moment, onClose }: { moment: Interlude; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!closesMoment(e.key)) return
      e.preventDefault() // so the same press can't also land on the sentence behind
      onClose()
    }
    addEventListener('keydown', onKey)
    const t = moment.kind === 'slump' ? undefined : setTimeout(onClose, AUTO_CLOSE_MS)
    return () => {
      removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [moment, onClose])

  return (
    <div className={`lk-moment kind-${moment.kind}`} onClick={onClose} role="dialog" aria-modal="true" aria-label="Tuxie">
      <div className="lk-moment-inner">
        {moment.kind === 'halfway' && (
          <span className="lk-moment-kicker" aria-hidden>
            Halfway
          </span>
        )}
        {moment.kind === 'tip' && (
          <span className="lk-moment-kicker" aria-hidden>
            Exam tip
          </span>
        )}
        <div className="talk lk-moment-row">
          <Bubble say={moment.text} className="lk-bubble">
            {moment.text}
          </Bubble>
          <Guide pose={MOMENT_POSE[moment.kind]} size={150} className="lk-moment-guide" />
        </div>
        {moment.kind === 'slump' ? (
          <button className="primary lk-moment-go" autoFocus onClick={onClose}>
            Keep going
          </button>
        ) : (
          <span className="lk-moment-skip">Tap to continue</span>
        )}
      </div>
    </div>
  )
}

/** The round's end: Tuxie presents the score in exam terms, then the map. */
export function LookSummary({
  items,
  results,
  progress,
  friendScore,
  onAgain,
  onTopic,
  onExam,
  onExamDate,
}: {
  items: Item[]
  results: boolean[]
  progress: Progress
  /** Set when a friend's link opened this round. */
  friendScore: number | null
  onAgain: () => void
  onTopic: (pattern: PatternId) => void
  onExam: () => void
  onExamDate: (date: string | undefined) => void
}) {
  const score = results.filter(Boolean).length
  // A round on one topic (a teacher's link, or a blind spot) goes on with that topic.
  const topic = items.length > 1 && items.every((i) => i.pattern === items[0].pattern) ? items[0].pattern : null
  const best = results.reduce((acc, ok) => ({ run: ok ? acc.run + 1 : 0, max: Math.max(acc.max, ok ? acc.run + 1 : 0) }), { run: 0, max: 0 }).max
  const popped = score >= results.length - 1
  const pose: Pose = score === results.length ? 'cheer' : popped ? 'jump' : 'watch'
  return (
    <>
      <section className={`lk-sum ${popped ? 'popped' : ''}`}>
        <div className="lk-sum-card">
          <p className="lk-score" aria-label={`${score} of ${results.length} right`}>
            <CountUp to={score} />
            <span>/{results.length}</span>
          </p>
          {best > 0 && (
            <p className="combo hot lk-best">
              <Icon name="crystal" size={18} /> Best run <b>×{best}</b>
            </p>
          )}
          {friendScore !== null && (
            <p className="lk-friend">
              Your friend got <b>{friendScore}/{results.length}</b> on these.
            </p>
          )}
          <p className="lk-res-hint">Tap a line to see the sentence and its rule.</p>
          <ol className="lk-results">
            {items.map((it, i) => (
              <li key={it.id} className={results[i] ? 'ok' : 'no'} style={{ '--n': i } as React.CSSProperties}>
                <details>
                  <summary>
                    <span className="lk-res-mark">
                      <Icon name={results[i] ? 'check' : 'cross'} size={16} label={results[i] ? 'right' : 'missed'} />
                    </span>
                    <b>
                      {topic ? POINTS[it.point] : PATTERN_NAMES[it.pattern]}{' '}
                      {it.b2 && <span className="lk-b2">B2 level</span>}
                    </b>
                    <Icon name="chevron" size={20} className="lk-res-more" />
                  </summary>
                  <Reviewed item={it} />
                </details>
              </li>
            ))}
          </ol>
        </div>
        <div className="lk-coach talk">
          <Bubble say="summary" className="lk-bubble">
            <b className="bubble-react">{lineFor(summaryMoment(score, results.length), items.map((i) => i.id).join())}</b>
            <span className="bubble-rule">{examLine(items, results)}</span>
          </Bubble>
          <Guide pose={pose} size={132} className="lk-guide" />
        </div>
        {topic ? (
          <>
            <button className="primary wide" onClick={() => onTopic(topic)}>
              Another 5: {PATTERN_NAMES[topic]}
            </button>
            <button className="ghost wide" onClick={onAgain}>
              Mix all topics
            </button>
          </>
        ) : (
          <button className="primary wide" onClick={onAgain}>
            Another 5
          </button>
        )}
        <RuleNews items={items} results={results} progress={progress} />
        <ShareRound items={items} score={score} />
        <ConsentAsk />
      </section>
      <BlindSpots progress={progress} onTopic={onTopic} />
      <ExamCard progress={progress} onStart={onExam} />
      <Plan progress={progress} onExamDate={onExamDate} />
      <Waitlist />
    </>
  )
}

/** What this round changed: rules put right after an earlier miss, and missed ones that will return. */
function RuleNews({ items, results, progress }: { items: Item[]; results: boolean[]; progress: Progress }) {
  const points = [...new Set(items.map((i) => i.point))]
  const fixed = points.filter((p) => progress.fixed?.[p] === progress.rounds)
  const back = [...new Set(items.filter((i, n) => !results[n] && progress.missed?.[i.id] !== undefined).map((i) => i.point))]
  if (!fixed.length && !back.length) return null
  return (
    <div className="lk-news">
      {fixed.length > 0 && (
        <p className="good">
          <b>You missed this before. Not today:</b>
          {fixed.map((p) => (
            <span key={p}>{POINTS[p]}</span>
          ))}
        </p>
      )}
      {back.length > 0 && (
        <p>
          <b>Coming back soon, to check it stuck:</b>
          {back.map((p) => (
            <span key={p}>{POINTS[p]}</span>
          ))}
        </p>
      )}
    </div>
  )
}

/** One sentence again at the end of the round: as it should be, with the slip crossed out, and the rule. */
function Reviewed({ item }: { item: Item }) {
  if (item.kind === 'clean')
    return (
      <div className="lk-review">
        <p>{item.sentence}</p>
        <small>No mistake here. {item.rule}</small>
      </div>
    )
  if (item.kind === 'meaning')
    return (
      <div className="lk-review">
        <p>
          <b>{item.right.text}</b> {item.right.means}
        </p>
        <p>
          {item.other.text} {item.other.means}
        </p>
        <small>{item.rule}</small>
      </div>
    )
  const [before, after] = item.wrong.split(item.error)
  return (
    <div className="lk-review">
      <p>
        {before}
        <s>{item.error}</s> <b>{item.fix}</b>
        {after}
      </p>
      <small>{item.rule}</small>
    </div>
  )
}
