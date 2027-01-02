import { useCallback, useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { interludeAfter, type Interlude } from './coach'
import { ExamCard, ExamSet } from './Exam'
import type { Item, PatternId } from './items/types'
import { BANK } from './items/bank'
import { POINTS } from './items/points'
import { isNewLink, parseLink } from './links'
import { CoachMoment, LookSummary } from './LookScreens'
import { MeaningRound } from './Meaning'
import { Plan } from './Plan'
import {
  daysToExam,
  dueRepeats,
  finishRound,
  isComeback,
  loadProgress,
  isNewcomer,
  localDay,
  missedBefore,
  neverTapped,
  newcomerOrder,
  pickMixedRound,
  pickTopicRound,
  recordAnswer,
  saveProgress,
  type Progress,
} from './progress'
import { BlindSpots } from './Results'
import { RoundLook } from './RoundLook'
import { track } from './track'
import { clearSteps, loadScreen, saveScreen, type Screen } from './session'
import { MARKS_EACH, pickSet } from './transform'
import { rules, SecretCard, TomorrowCard } from './Tomorrow'
import { Tuxie } from './Tuxie'

const LINK = parseLink(location.search, BANK)
/** Set only when this tab opens the link for the first time; a reload continues where the player was. */
const FRESH_LINK = LINK && isNewLink(location.search) ? LINK : null

/** How long the next sentence ignores taps after Tuxie's moment closes. */
const SETTLE_MS = 600

const roundScreen = (items: Item[]): Screen => ({ name: 'round', items, index: 0, results: [] })
const examScreen = (p: Progress): Screen => ({ name: 'exam', items: pickSet(p.exam?.seen ?? []), index: 0, marks: [] })

/** A finished round or exam set from an earlier day: what was waiting for today is on the start screen. */
const isOld = (s: Screen, p: Progress) =>
  (s.name === 'summary' || (s.name === 'exam' && s.index >= s.items.length)) && p.days.at(-1) !== localDay()

function firstScreen(progress: Progress): Screen {
  if (FRESH_LINK) clearSteps()
  if (FRESH_LINK?.kind === 'set') return roundScreen(!isNewcomer(progress) ? FRESH_LINK.items : newcomerOrder(FRESH_LINK.items))
  if (FRESH_LINK?.kind === 'topic') return roundScreen(pickTopicRound(BANK, progress, FRESH_LINK.pattern))
  if (FRESH_LINK?.kind === 'exam') return examScreen(progress)
  const saved = loadScreen(BANK)
  // New visitors skip the start screen and land straight on their first sentence.
  return saved.name === 'home' && progress.rounds === 0 ? roundScreen(pickMixedRound(BANK, progress)) : isOld(saved, progress) ? { name: 'home' } : saved
}

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress())
  const [screen, setScreen] = useState<Screen>(() => firstScreen(progress))
  useEffect(() => saveScreen(screen), [screen])
  // Phones keep a tab open for days: coming back to it tomorrow must show tomorrow.
  useEffect(() => {
    const onShow = () => {
      if (document.visibilityState !== 'visible' || !isOld(screen, progress)) return
      scrollTo(0, 0) // the tip that opened is at the top
      setScreen({ name: 'home' })
    }
    document.addEventListener('visibilitychange', onShow)
    return () => document.removeEventListener('visibilitychange', onShow)
  }, [screen, progress])

  const update = (p: Progress) => {
    setProgress(p)
    saveProgress(p)
  }

  // Tuxie's word between two sentences; not saved, it is gone on reload.
  const [interlude, setInterlude] = useState<Interlude | null>(null)
  // The last moment shown this round, kept after it closes so two tips never come back to back.
  const lastMoment = useRef<Interlude['kind'] | null>(null)

  // His moment closes by itself, so a tap meant for it can land just after: the sentence behind waits a beat.
  const [settling, setSettling] = useState(false)
  const closeMoment = useCallback(() => {
    setInterlude(null)
    setSettling(true)
  }, [])
  useEffect(() => {
    if (!settling) return
    const t = setTimeout(() => setSettling(false), SETTLE_MS)
    return () => clearTimeout(t)
  }, [settling])

  const go = (next: Screen) => {
    lastMoment.current = null
    scrollTo(0, 0)
    setScreen(next)
  }
  const start = () => go(roundScreen(pickMixedRound(BANK, progress)))
  const startTopic = (pattern: PatternId) => go(roundScreen(pickTopicRound(BANK, progress, pattern)))
  const startExam = () => go(examScreen(progress))
  const setExamDate = (examDate: string | undefined) => update({ ...progress, examDate })

  /** One finished practice (a round or an exam set) counts for the day. */
  const finish = (p: Progress) => {
    const after = finishRound(p)
    update(after)
    if (isComeback(p, after)) track('comeback')
  }

  if (screen.name === 'exam') {
    const onMarked = (marks: number) => {
      const item = screen.items[screen.index]
      const exam = progress.exam ?? { seen: [], marks: 0, outOf: 0 }
      const p: Progress = {
        ...progress,
        exam: { seen: [...exam.seen.filter((id) => id !== item.id), item.id], marks: exam.marks + marks, outOf: exam.outOf + MARKS_EACH },
      }
      if (screen.index + 1 === screen.items.length) {
        finish(p)
        track('exam_done')
      } else update(p)
      scrollTo(0, 0)
      setScreen({ ...screen, index: screen.index + 1, marks: [...screen.marks, marks] })
    }
    return (
      <main>
        <Header />
        <ExamSet items={screen.items} index={screen.index} marks={screen.marks} onMarked={onMarked} onAgain={startExam} onRound={start} />
        {screen.index >= screen.items.length && (
          <>
            <SecretCard progress={progress} />
            <TomorrowCard progress={progress} />
          </>
        )}
      </main>
    )
  }

  if (screen.name === 'round') {
    const item = screen.items[screen.index]
    const onDone = (ok: boolean) => {
      const p = recordAnswer(progress, item, ok)
      const results = [...screen.results, ok]
      scrollTo(0, 0) // the explanation may have been scrolled; the next sentence and the score start at their top
      if (screen.index === 0) track('round_start')
      if (screen.index + 1 < screen.items.length) {
        update(p)
        setScreen({ ...screen, index: screen.index + 1, results })
        const moment = interludeAfter({ item, results, total: screen.items.length, lastKind: lastMoment.current })
        lastMoment.current = moment?.kind ?? null
        setInterlude(moment)
      } else {
        finish(p)
        track('round_done')
        setScreen({ name: 'summary', items: screen.items, results })
      }
    }
    const again = missedBefore(progress, item)
    const firstEver = isNewcomer(progress)
    // How to answer is said once, on the first sentence that is tapped rather than sent.
    const firstTap = item.kind !== 'meaning' && neverTapped(progress)
    return (
      <main>
        {item.kind === 'meaning' ? (
          <MeaningRound
            key={item.id}
            item={item}
            firstEver={firstEver}
            again={!!again}
            index={screen.index}
            total={screen.items.length}
            streak={streakOf(screen.results)}
            paused={!!interlude || settling}
            onDone={onDone}
          />
        ) : (
          <RoundLook
            key={item.id}
            item={item}
            firstEver={firstEver}
            firstTap={firstTap}
            again={again}
            index={screen.index}
            total={screen.items.length}
            streak={streakOf(screen.results)}
            paused={!!interlude || settling}
            onDone={onDone}
          />
        )}
        {interlude && <CoachMoment moment={interlude} onClose={closeMoment} />}
      </main>
    )
  }

  if (screen.name === 'summary')
    return (
      <main>
        <LookSummary
          items={screen.items}
          results={screen.results}
          progress={progress}
          friendScore={LINK?.kind === 'set' && LINK.items.every((i) => screen.items.includes(i)) ? LINK.by : null}
          onAgain={start}
          onTopic={startTopic}
          onExam={startExam}
          onExamDate={setExamDate}
        />
      </main>
    )

  const days = daysToExam(progress)
  const counting = days !== null && days > 0
  const back = dueRepeats(BANK, progress)
  const backLine = `${rules(back.length)} you missed ${back.length === 1 ? 'is' : 'are'} back.`
  return (
    <main>
      <Header />
      <SecretCard progress={progress} />
      <section className="hero">
        <div className="hero-art">
          <Tuxie mood="happy" size={120} />
        </div>
        <h1 className="ph-mask">{counting ? `${days} ${days === 1 ? 'day' : 'days'} to your exam.` : back.length ? backLine : 'Fewer slips on exam day.'}</h1>
        {back.length > 0 ? (
          <p>
            {counting && `${backLine} `}Got {back.length === 1 ? 'it' : 'them'} now? 5 sentences, about 90 seconds.
            <b className="hero-rules">{back.map((i) => POINTS[i.point]).join('\u00a0· ')}</b>
          </p>
        ) : (
          <p>5 real-world sentences. See what your English really says, and fix the slips examiners mark down. About 90 seconds.</p>
        )}
        {progress.rounds === 0 && <Demo />}
        <ol className="steps" aria-label="How it works">
          <li>
            <b>1</b> Send
          </li>
          <li>
            <b>2</b> Fix
          </li>
          <li>
            <b>3</b> Learn
          </li>
        </ol>
        <div className="hero-go">
          <button className="primary wide" onClick={start}>
            <Icon name="play" size={18} /> {progress.rounds ? 'Next round' : 'Start'}
          </button>
        </div>
        <small>For Cambridge B2 First candidates · free · no account</small>
      </section>
      <ExamCard progress={progress} onStart={startExam} />
      {progress.rounds > 0 && <BlindSpots progress={progress} onTopic={startTopic} />}
      <Plan progress={progress} onExamDate={setExamDate} />
      <small className="foot">
        Independent practice, not connected with Cambridge. <a href="/privacy.html">Privacy</a>
      </small>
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
