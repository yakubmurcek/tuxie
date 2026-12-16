import { useEffect, useState } from 'react'
import { interludeAfter, type Interlude } from './coach'
import { Icon, SceneObject, type ObjectName } from './Icons'
import { BANK } from './items/bank'
import { LOOK } from './look'
import { CoachMoment, LookSummary } from './LookScreens'
import { finishRound, loadProgress, pickThemedRound, recordAnswer, saveProgress, PATTERN_NAMES, type Progress } from './progress'
import { cheerFor } from './lines'
import { BlindSpots, CountUp, Week } from './Results'
import { Round } from './Round'
import { RoundLook } from './RoundLook'
import { Waitlist } from './Waitlist'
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

  // Tuxie's word between two sentences (?look= designs only); not saved, it is gone on reload.
  const [interlude, setInterlude] = useState<Interlude | null>(null)

  const start = () => setScreen({ name: 'round', ...pickThemedRound(BANK, progress), index: 0, results: [] })

  if (screen.name === 'round') {
    const item = screen.items[screen.index]
    const onDone = (ok: boolean) => {
      let p = recordAnswer(progress, item, ok)
      const results = [...screen.results, ok]
      if (screen.index + 1 < screen.items.length) {
        update(p)
        setScreen({ ...screen, index: screen.index + 1, results })
        if (LOOK) setInterlude(interludeAfter({ item, results, total: screen.items.length, lastKind: interlude?.kind }))
      } else {
        p = finishRound(p)
        update(p)
        setScreen({ name: 'summary', items: screen.items, results })
      }
    }
    const firstEver = progress.rounds === 0 && screen.index === 0
    return (
      <main className={screen.theme ? `in-${screen.theme.id}` : ''}>
        {screen.theme && <Backdrop theme={screen.theme.id} />}
        {LOOK ? (
          <>
            <RoundLook
              key={item.id}
              look={LOOK}
              item={item}
              firstEver={firstEver}
              index={screen.index}
              total={screen.items.length}
              streak={streakOf(screen.results)}
              onDone={onDone}
            />
            {interlude && <CoachMoment look={LOOK} moment={interlude} onClose={() => setInterlude(null)} />}
          </>
        ) : (
          <Round
            key={item.id}
            item={item}
            theme={screen.theme}
            firstEver={firstEver}
            index={screen.index}
            total={screen.items.length}
            onDone={onDone}
          />
        )}
      </main>
    )
  }

  if (screen.name === 'summary' && LOOK)
    return (
      <main>
        <LookSummary look={LOOK} items={screen.items} results={screen.results} progress={progress} onAgain={start} />
      </main>
    )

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
                <Icon name={ok ? 'check' : 'cross'} size={18} />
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

/** Right answers in a row at the end of the round so far. */
function streakOf(results: boolean[]) {
  let n = 0
  for (let i = results.length - 1; i >= 0 && results[i]; i--) n++
  return n
}

/** The round's setting drawn behind the cards, so the theme is felt, not labelled. */
const BACKDROPS: Record<string, ObjectName[]> = {
  work: ['laptop', 'mug', 'laptop'],
  friends: ['phone', 'headphones', 'phone'],
  home: ['plant', 'key', 'plant'],
  out: ['plane', 'suitcase', 'plane'],
}
function Backdrop({ theme }: { theme: string }) {
  return (
    <div className="backdrop" aria-hidden>
      {(BACKDROPS[theme] ?? []).map((e, i) => (
        <span key={i} style={{ '--i': i } as React.CSSProperties}>
          <SceneObject name={e} size={i === 1 ? 64 : 84} />
        </span>
      ))}
    </div>
  )
}
