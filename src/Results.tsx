import { useEffect, useState } from 'react'
import { BANK } from './items/bank'
import type { PatternId } from './items/types'
import { daysThisWeek, PATTERN_NAMES, spotOf, type Progress } from './progress'

const WEEK_GOAL = 4

export function Week({ progress }: { progress: Progress }) {
  const n = daysThisWeek(progress)
  const share = Math.min(1, n / WEEK_GOAL)
  const R = 30
  const C = 2 * Math.PI * R
  return (
    <div className="week">
      <svg className="ring" viewBox="0 0 72 72" width="72" height="72" aria-hidden>
        <circle className="ring-track" cx="36" cy="36" r={R} />
        <circle
          className="ring-fill"
          cx="36"
          cy="36"
          r={R}
          strokeDasharray={C}
          style={{ '--off': C * (1 - share), '--c': C } as React.CSSProperties}
        />
        {share >= 1 ? (
          <path className="ring-done" d="M25 37l8 8 15-17" transform="rotate(90 36 36)" />
        ) : (
          <text x="36" y="42" textAnchor="middle">
            {`${Math.min(n, 7)}/${WEEK_GOAL}`}
          </text>
        )}
      </svg>
      <span>
        <b className="week-title">Weekly goal</b>
        <span>
          This week: <b>{Math.min(n, 7)}</b> of {WEEK_GOAL} days
        </span>
      </span>
    </div>
  )
}

/** Where the learner slips: one bar per grammar pattern = share answered right, weakest first. */
export function BlindSpots({ progress }: { progress: Progress }) {
  const ids = [...new Set(BANK.map((i) => i.pattern))] as PatternId[]
  const rows = ids
    .map((id) => ({ id, ...spotOf(progress.patterns[id]) }))
    .sort((a, b) => (a.rate ?? 2) - (b.rate ?? 2))
  return (
    <section className="card spots">
      <div className="spots-head">
        <h2>Your blind spots</h2>
        <small>Weakest first</small>
      </div>
      <div className="spot-grid">
        {rows.map((r, n) => (
          <div className={`spot ${r.tone}`} key={r.id} style={{ '--n': n } as React.CSSProperties}>
            <span className="spot-pct">{r.rate === null ? '–' : `${Math.round(r.rate * 100)}%`}</span>
            <span className="spot-name">{PATTERN_NAMES[r.id]}</span>
            <span className={`meter ${r.tone}`}>
              <i style={{ width: `${Math.max(r.rate === null ? 0 : 6, (r.rate ?? 0) * 100)}%` }} />
            </span>
            <small>{r.label}</small>
          </div>
        ))}
      </div>
    </section>
  )
}

/** The score ticks up from 0 once, unless the reader asked for less motion. */
export function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(() =>
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0,
  )
  useEffect(() => {
    if (n >= to) return
    const t = setTimeout(() => setN((x) => Math.min(to, x + 1)), n === 0 ? 450 : 160)
    return () => clearTimeout(t)
  }, [n, to])
  return <span className="count">{n}</span>
}

