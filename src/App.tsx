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
import { Waitlist } from './Waitlist'
import { loadScreen, saveScreen, type Screen } from './session'

const WEEK_GOAL = 4

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [screen, setScreen] = useState<Screen>(() => loadScreen(BANK))
  useEffect(() => saveScreen(screen), [screen])

  const update = (p: Progress) => {
    setProgress(p)
    saveProgress(p)
  }

  const start = () => setScreen({ name: 'round', ...pickThemedRound(BANK, progress), index: 0, results: [] })

  if (screen.name === 'round') {
    const item = screen.items[screen.index]
    return (
      <main>
        <Header />
        <Round
          key={item.id}
          item={item}
          theme={screen.theme}
          index={screen.index}
          total={screen.items.length}
          onDone={(ok) => {
            let p = recordAnswer(progress, item, ok)
            const results = [...screen.results, ok]
            if (screen.index + 1 < screen.items.length) {
              update(p)
              setScreen({ ...screen, index: screen.index + 1, results })
            } else {
              p = finishRound(p)
              update(p)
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
          <p className="big">
            {score}/{screen.results.length}
          </p>
          <p className="dots big-dots">
            {screen.results.map((ok, i) => (
              <i key={i} className={ok ? 'ok' : 'no'} title={PATTERN_NAMES[screen.items[i].pattern]} />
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
        <h1>Find the mistake.</h1>
        <p>5 everyday English sentences. Spot the slip, fix it, learn the rule. About 90 seconds.</p>
        <Demo />
        <button className="primary wide" onClick={start}>
          {progress.rounds ? '▶ Next round' : '▶ Start'}
        </button>
        <small>For B1–B2 learners · free · no account</small>
      </section>
      {progress.rounds > 0 && <BlindSpots progress={progress} />}
    </main>
  )
}

function Header() {
  return (
    <header>
      <span className="logo">🐧 Tuxie</span>
    </header>
  )
}

/** A static picture of one turn, so a stranger gets it before tapping Start. */
function Demo() {
  return (
    <div className="demo" aria-hidden>
      <span>She</span> <span className="miss">work</span> <span>from home on Fridays.</span>
      <div className="demo-fix">
        <s>work</s> → <b>works</b>
      </div>
    </div>
  )
}

function Week({ progress }: { progress: Progress }) {
  const n = daysThisWeek(progress)
  return (
    <div className="week">
      <span>
        This week: <b>{Math.min(n, 7)}</b> of {WEEK_GOAL} days
      </span>
      <span className="bar">
        <i style={{ width: `${Math.min(100, (n / WEEK_GOAL) * 100)}%` }} />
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
      <h2>Your blind spots</h2>
      {rows.map((r) => (
        <div className="spot" key={r.id}>
          <span>{PATTERN_NAMES[r.id]}</span>
          <span className={`meter ${r.tone}`}>
            <i style={{ width: `${Math.max(r.rate === null ? 0 : 6, (r.rate ?? 0) * 100)}%` }} />
          </span>
          <small>{r.label}</small>
        </div>
      ))}
    </section>
  )
}
