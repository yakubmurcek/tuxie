import { useEffect } from 'react'
import { examLine, type Interlude } from './coach'
import { Bubble, Guide } from './Guide'
import { Icon } from './Icons'
import type { Item } from './items/types'
import { lineFor, summaryMoment } from './lines'
import type { Look } from './look'
import { PATTERN_NAMES, type Progress } from './progress'
import { BlindSpots, CountUp, Week } from './Results'
import { sceneOf } from './Scene'
import type { Pose } from './Tuxie'
import { Waitlist } from './Waitlist'

const MOMENT_POSE: Record<Interlude['kind'], Pose> = { tip: 'point', halfway: 'jump', slump: 'watch' }
const AUTO_CLOSE_MS = 3600

/**
 * Tuxie steps in between two sentences: an exam tip, the halfway beat, or a word after two misses.
 * One tap anywhere closes it; tips and halfway also close by themselves so the round keeps moving.
 */
export function CoachMoment({ look, moment, onClose }: { look: Look; moment: Interlude; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    const t = moment.kind === 'slump' ? undefined : setTimeout(onClose, AUTO_CLOSE_MS)
    return () => {
      removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [moment, onClose])

  return (
    <div className={`lk-moment kind-${moment.kind}`} onClick={onClose} role="dialog" aria-label="Tuxie">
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
        <Bubble say={moment.text} className="lk-bubble lk-moment-bubble">
          {moment.text}
        </Bubble>
        <Guide pose={MOMENT_POSE[moment.kind]} size={look === 'c' ? 190 : 150} className="lk-moment-guide" />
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

/** The round's end in the ?look= designs: Tuxie presents the score in exam terms, then the map. */
export function LookSummary({
  look,
  items,
  results,
  progress,
  onAgain,
}: {
  look: Look
  items: Item[]
  results: boolean[]
  progress: Progress
  onAgain: () => void
}) {
  const score = results.filter(Boolean).length
  const best = results.reduce((acc, ok) => ({ run: ok ? acc.run + 1 : 0, max: Math.max(acc.max, ok ? acc.run + 1 : 0) }), { run: 0, max: 0 }).max
  const pose: Pose = score === results.length ? 'cheer' : score >= results.length - 1 ? 'jump' : score >= 2 ? 'point' : 'watch'
  return (
    <>
      <section className="lk-sum">
        <div className="lk-sum-stage">
          <Guide pose={pose} size={look === 'c' ? 170 : 132} className="lk-guide" />
          <Bubble say="summary" className="lk-bubble">
            <b className="bubble-react">{lineFor(summaryMoment(score, results.length), items.map((i) => i.id).join())}</b>
            <span className="bubble-rule">{examLine(items, results)}</span>
          </Bubble>
        </div>
        <p className="lk-score" aria-label={`${score} of ${results.length} right`}>
          <CountUp to={score} />
          <span>/{results.length}</span>
        </p>
        {look === 'b' && (
          <p className="combo hot lk-best">
            <Icon name="crystal" size={20} /> Best run <b>×{best}</b>
          </p>
        )}
        <ol className="lk-results">
          {items.map((it, i) => (
            <li key={it.id} className={results[i] ? 'ok' : 'no'} style={{ '--n': i } as React.CSSProperties}>
              <span className="lk-res-mark">
                <Icon name={results[i] ? 'check' : 'cross'} size={18} label={results[i] ? 'right' : 'missed'} />
              </span>
              <b>{PATTERN_NAMES[it.pattern]}</b>
              <small>{sceneOf(it.context).who}</small>
            </li>
          ))}
        </ol>
        <button className="primary wide" onClick={onAgain}>
          Another 5
        </button>
        <Week progress={progress} />
      </section>
      <BlindSpots progress={progress} />
      <Waitlist />
    </>
  )
}
