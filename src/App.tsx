import { useEffect, useRef, useState } from 'react'
import { interludeAfter, type Interlude } from './coach'
import { BANK } from './items/bank'
import { CoachMoment, LookSummary } from './LookScreens'
import { finishRound, isComeback, loadProgress, pickThemedRound, recordAnswer, saveProgress, type Progress } from './progress'
import { BlindSpots } from './Results'
import { RoundLook } from './RoundLook'
import { firstSource, track } from './track'
import { loadScreen, saveScreen, type Screen } from './session'
import { Tuxie } from './Tuxie'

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

  // Tuxie's word between two sentences; not saved, it is gone on reload.
  const [interlude, setInterlude] = useState<Interlude | null>(null)
  // The last moment shown this round, kept after it closes so two tips never come back to back.
  const lastMoment = useRef<Interlude['kind'] | null>(null)

  const start = () => {
    lastMoment.current = null
    setScreen({ name: 'round', ...pickThemedRound(BANK, progress), index: 0, results: [] })
  }

  if (screen.name === 'round') {
    const item = screen.items[screen.index]
    const onDone = (ok: boolean) => {
      let p = recordAnswer(progress, item, ok)
      const results = [...screen.results, ok]
      if (screen.index === 0) track('round_start')
      if (screen.index + 1 < screen.items.length) {
        update(p)
        setScreen({ ...screen, index: screen.index + 1, results })
        const moment = interludeAfter({ item, results, total: screen.items.length, lastKind: lastMoment.current })
        lastMoment.current = moment?.kind ?? null
        setInterlude(moment)
      } else {
        const before = p
        p = finishRound(p)
        update(p)
        track('round_done')
        if (isComeback(before, p)) track('comeback', firstSource())
        setScreen({ name: 'summary', items: screen.items, results })
      }
    }
    const firstEver = progress.rounds === 0 && screen.index === 0
    return (
      <main className={screen.theme ? `in-${screen.theme.id}` : ''}>
        <RoundLook
          key={item.id}
          item={item}
          firstEver={firstEver}
          index={screen.index}
          total={screen.items.length}
          streak={streakOf(screen.results)}
          paused={!!interlude}
          onDone={onDone}
        />
        {interlude && <CoachMoment moment={interlude} onClose={() => setInterlude(null)} />}
      </main>
    )
  }

  if (screen.name === 'summary')
    return (
      <main>
        <LookSummary items={screen.items} results={screen.results} progress={progress} onAgain={start} />
      </main>
    )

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

/** Right answers in a row at the end of the round so far. */
function streakOf(results: boolean[]) {
  let n = 0
  for (let i = results.length - 1; i >= 0 && results[i]; i--) n++
  return n
}
