import { useState } from 'react'
import { BANK } from './items/bank'
import type { Item, PatternId } from './items/types'
import {
  MAX_LEVEL,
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
import type { Theme } from './themes'

type Screen = { name: 'home' } | { name: 'round'; theme: Theme | null; items: Item[]; index: number; results: boolean[] } | { name: 'summary'; items: Item[]; results: boolean[] }

const WEEK_GOAL = 4

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [screen, setScreen] = useState<Screen>({ name: 'home' })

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

/** Where the learner slips: one bar per grammar pattern, coloured by level. */
function BlindSpots({ progress }: { progress: Progress }) {
  const ids = [...new Set(BANK.map((i) => i.pattern))] as PatternId[]
  return (
    <section className="card spots">
      <h2>Your blind spots</h2>
      {ids.map((id) => {
        const s = progress.patterns[id]
        const level = s ? s.level : -1
        const label = level < 0 ? 'not tried' : level <= 1 ? 'weak' : level <= 3 ? 'getting there' : 'solid'
        return (
          <div className="spot" key={id}>
            <span>{PATTERN_NAMES[id]}</span>
            <span className={`meter l${Math.max(0, level)}`}>
              <i style={{ width: level < 0 ? '0%' : `${((level + 1) / (MAX_LEVEL + 1)) * 100}%` }} />
            </span>
            <small>{label}</small>
          </div>
        )
      })}
    </section>
  )
}
