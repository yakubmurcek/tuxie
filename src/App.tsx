import { useEffect, useState } from 'react'
import { BANK } from './items/bank'
import type { PatternId } from './items/types'
import {
  spotOf,
  PATTERN_NAMES,
  daysThisWeek,
  finishRound,
  loadProgress,
  pickThemedRound,
  recordAnswer,
  saveProgress,
  type Progress,
} from './progress'
import { Round } from './Round'
import { track } from './track'
import { Waitlist } from './Waitlist'
import { loadScreen, saveScreen, type Screen } from './session'
import { Tuxie } from './Tuxie'

const WEEK_GOAL = 4

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  // New visitors skip the start screen and land straight on their first sentence.
  const [screen, setScreen] = useState<Screen>(() => {
    const saved = loadScreen(BANK)
    return saved.name === 'home' && progress.rounds === 0
      ? { name: 'round', ...pickThemedRound(BANK, progress), index: 0, results: [] }
      : saved
  })
  useEffect(() => saveScreen(screen), [screen])

  const update = (p: Progress) => {
    setProgress(p)
    saveProgress(p)
  }

  const start = () => setScreen({ name: 'round', ...pickThemedRound(BANK, progress), index: 0, results: [] })

  if (screen.name === 'round') {
    const item = screen.items[screen.index]
    return (
      <main className={screen.theme ? `in-${screen.theme.id}` : ''}>
        {screen.theme && <Backdrop theme={screen.theme.id} />}
                <Round
          key={item.id}
          item={item}
          theme={screen.theme}
          firstEver={progress.rounds === 0 && screen.index === 0}
          index={screen.index}
          total={screen.items.length}
          onDone={(ok) => {
            let p = recordAnswer(progress, item, ok)
            const results = [...screen.results, ok]
            if (screen.index === 0) track('round_start')
            if (screen.index + 1 < screen.items.length) {
              update(p)
              setScreen({ ...screen, index: screen.index + 1, results })
            } else {
              p = finishRound(p)
              update(p)
              track('round_done')
              setScreen({ name: 'summary', items: screen.items, results })
            }
          }}
        />
      </main>
    )
  }

  if (screen.name === 'summary') {
    const score = screen.results.filter(Boolean).length
    return (
      <main>
        <Header />
        <section className="card summary">
          <div className="summary-hero">
            <Tuxie mood="cheer" size={112} />
            <div className="sparkles" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
          <h2 className="summary-title">{cheerFor(score, screen.results.length)}</h2>
          <p className="big" aria-label={`${score} of ${screen.results.length} right`}>
            <CountUp to={score} />
            <span>/{screen.results.length}</span>
          </p>
          <p className="dots big-dots">
            {screen.results.map((ok, i) => (
              <i key={i} className={ok ? 'ok' : 'no'} title={PATTERN_NAMES[screen.items[i].pattern]} style={{ '--n': i } as React.CSSProperties}>
                {ok ? '✓' : '✕'}
              </i>
            ))}
          </p>
          <button className="primary wide" onClick={start}>
            ▶ Another 5
          </button>
          <Week progress={progress} />
        </section>
        <BlindSpots progress={progress} />
        <Waitlist />
      </main>
    )
  }

  return (
    <main>
      <Header />
      <section className="hero">
        <div className="hero-art">
          <Tuxie mood="happy" size={120} />
        </div>
        <h1>Fewer slips on exam day.</h1>
        <p>5 real-world sentences. Spot the grammar slip examiners mark down, fix it, learn the rule. About 90 seconds.</p>
        <Demo />
        <ol className="steps" aria-label="How it works">
          <li>
            <b>1</b> Spot
          </li>
          <li>
            <b>2</b> Fix
          </li>
          <li>
            <b>3</b> Learn
          </li>
        </ol>
        <button className="primary wide dock" onClick={start}>
          {progress.rounds ? '▶ Next round' : '▶ Start'}
        </button>
        <small>For Cambridge B2 First candidates · free · no account</small>
      </section>
      {progress.rounds > 0 && <BlindSpots progress={progress} />}
    </main>
  )
}

function Header() {
  return (
    <header>
      <span className="logo">
        <Tuxie size={34} />
        Tuxie
      </span>
    </header>
  )
}

/** A static picture of one turn, so a stranger gets it before tapping Start. */
function Demo() {
  return (
    <div className="demo" aria-hidden>
      <div className="demo-bubble">
        <span>She</span> <span className="miss">work</span> <span>from home on Fridays.</span>
      </div>
      <div className="demo-fix">
        <s>work</s> <span className="arrow">→</span> <b>works</b>
      </div>
    </div>
  )
}

function Week({ progress }: { progress: Progress }) {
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
        <text x="36" y="42" textAnchor="middle">
          {share >= 1 ? '🔥' : `${Math.min(n, 7)}/${WEEK_GOAL}`}
        </text>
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
function BlindSpots({ progress }: { progress: Progress }) {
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

function cheerFor(score: number, total: number) {
  if (score === total) return 'Perfect round!'
  if (score >= total - 1) return 'Great round!'
  if (score >= total / 2) return 'Nice work!'
  return 'Good practice!'
}

/** The score ticks up from 0 once, unless the reader asked for less motion. */
function CountUp({ to }: { to: number }) {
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

/** The round's setting drawn behind the cards, so the theme is felt, not labelled. */
const BACKDROPS: Record<string, string[]> = {
  work: ['💻', '☕', '📎', '📊', '🗂️', '🖊️'],
  friends: ['🍕', '🎉', '📱', '🎧', '🍿', '⚽'],
  home: ['🛋️', '🪴', '🔑', '🧺', '🕯️', '🍳'],
  out: ['✈️', '🧳', '🗺️', '🎟️', '🛍️', '🏨'],
}
function Backdrop({ theme }: { theme: string }) {
  return (
    <div className="backdrop" aria-hidden>
      {(BACKDROPS[theme] ?? []).map((e, i) => (
        <span key={i} style={{ '--i': i } as React.CSSProperties}>
          {e}
        </span>
      ))}
    </div>
  )
}
