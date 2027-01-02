import { useEffect, useRef, useState } from 'react'
import { HINT_DELAY_MS, hintFor } from './coach'
import { Bubble, Guide } from './Guide'
import { Icon } from './Icons'
import type { CleanItem, ErrorItem } from './items/types'
import { lineFor } from './lines'
import { reducedMotion } from './look'
import { PATTERN_NAMES } from './progress'
import { RichScene } from './Scene'
import { Report } from './Report'
import { trackAnswer, type AnswerStats } from './track'
import type { Pose } from './Tuxie'
import { clearStep, loadStep, saveStep } from './session'
import { useRound } from './useRound'

const CONFETTI = Array.from({ length: 14 }, (_, i) => i)
export const LEAVE_MS = 360

interface Props {
  item: ErrorItem | CleanItem
  firstEver?: boolean
  /** The player's first sentence to tap in: say how. */
  firstTap?: boolean
  /** The player missed this very sentence before, or its rule in another sentence. */
  again?: 'same' | 'rule' | null
  index: number
  total: number
  /** Right answers in a row before this sentence (the combo). */
  streak: number
  /** Tuxie is talking over the screen: hold the hesitation timer, and keep the keyboard out of the sentence behind him. */
  paused?: boolean
  onDone: (ok: boolean) => void
}

/** Small stable number per sentence, so reactions vary between sentences but not on reload. */
const flip = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 === 0

/**
 * One sentence in the new design (?look=new). Same flow as the classic round (useRound). The
 * sentence sits in its real setting (phone, team chat, email, interview); Tuxie peeks over its top
 * edge with his flippers on it, switching corners as the moment changes (watching, hinting,
 * pointing, wincing) and jumping out in front of it when the answer is right.
 */
export function RoundLook({ item, firstEver, firstTap, again, index, total, streak, paused, onDone }: Props) {
  const { phase, tapped, words, inSpan, finds, options, tapWord, looksGood, pick, clear } = useRound(item)
  const [hint, setHint] = useState(false)
  const [leaving, setLeaving] = useState(false)

  // Anonymous per-sentence stats: how it was answered and how long it took (sent once, on the final answer).
  const shownAt = useRef(0)
  // The first tap is kept per sentence for the tab, so a reload during the fix step still sends this answer.
  const [restored] = useState(() => loadStep<{ spot: AnswerStats['spot']; tapped: string; ms: number } | null>(`${item.id}.spotted`, null))
  const spotted = useRef(restored)
  useEffect(() => {
    shownAt.current = performance.now() - (spotted.current?.ms ?? 0)
  }, [])
  const since = () => Math.round(performance.now() - shownAt.current)
  const send = (picked: string, ok: boolean) => {
    const s = spotted.current
    if (s) trackAnswer({ item: item.id, spot: s.spot, tapped: s.tapped, picked, ok, msSpot: s.ms, msTotal: since() })
    clearStep(`${item.id}.spotted`)
  }
  const onWord = (i: number) => {
    if (phase.step !== 'spot') return
    const clean = item.kind === 'clean'
    spotted.current = { spot: clean ? 'clean-wrong' : finds(i) ? 'found' : 'missed', tapped: words[i], ms: since() }
    saveStep(`${item.id}.spotted`, spotted.current)
    if (clean) send('', false)
    tapWord(i)
  }
  const onLooksGood = () => {
    if (phase.step !== 'spot') return
    const clean = item.kind === 'clean'
    spotted.current = { spot: clean ? 'clean-ok' : 'looks-good-wrong', tapped: '', ms: since() }
    saveStep(`${item.id}.spotted`, spotted.current)
    if (clean) send('', true)
    looksGood()
  }
  const onPick = (option: string) => {
    if (phase.step !== 'fix' || item.kind !== 'error') return
    send(option, phase.foundIt && option === item.fix)
    pick(option)
  }

  useEffect(() => {
    if (phase.step !== 'spot' || paused) return
    const t = setTimeout(() => setHint(true), HINT_DELAY_MS)
    return () => clearTimeout(t)
  }, [phase.step, paused])

  const next = () => {
    if (phase.step !== 'reveal' || leaving) return
    const ok = phase.ok
    const go = () => {
      clear()
      onDone(ok)
    }
    if (reducedMotion()) return go()
    setLeaving(true)
    setTimeout(go, LEAVE_MS)
  }

  const hinting = phase.step === 'spot' && hint
  const pose: Pose =
    phase.step === 'spot'
      ? hinting
        ? 'think'
        : 'watch'
      : phase.step === 'fix'
        ? 'point'
        : phase.ok
          ? flip(item.id)
            ? 'jump'
            : 'cheer'
          : flip(item.id)
            ? 'wince'
            : 'think'
  // Which bottom corner of the scene he peeks from; he moves between moments so he never feels parked.
  const side: 'left' | 'right' =
    phase.step === 'spot' ? (hinting ? 'left' : 'right') : phase.step === 'fix' ? 'left' : phase.ok ? 'right' : 'left'
  const out = phase.step === 'reveal' && phase.ok

  let say: string
  let line: string
  if (phase.step === 'spot') {
    say = hinting ? 'hint' : 'spot'
    line = hinting ? hintFor(item) : lineFor(firstTap ? 'first' : again ? (again === 'same' ? 'again' : 'againRule') : streak >= 2 ? 'spotStreak' : 'spot', item.id)
  } else if (phase.step === 'fix') {
    say = phase.foundIt ? 'found' : 'missed'
    line = lineFor(phase.foundIt ? 'found' : 'missed', item.id)
  } else {
    say = phase.ok ? 'right' : 'wrong'
    line = lineFor(item.kind === 'clean' ? (phase.ok ? 'cleanRight' : 'cleanWrong') : phase.ok ? 'right' : 'wrong', item.id)
  }

  const result = phase.step === 'reveal' ? (phase.ok ? 'is-right' : 'is-wrong') : ''
  const showSpan = phase.step !== 'spot' && item.kind === 'error'

  return (
    <div
      className={`lk-round step-${phase.step} ${result} side-${side} ${out ? 'popped' : ''} ${hinting ? 'hinting' : ''} ${leaving ? 'leaving' : ''}`}
      inert={paused}
    >
      <Hud index={index} total={total} streak={streak} ok={phase.step === 'reveal' ? phase.ok : null} />

      {firstEver && phase.step === 'spot' && <Intro />}
      <div className="lk-gap" aria-hidden />
      <div className="lk-coach talk">
        <Bubble say={`${item.id}.${say}`} className="lk-bubble">
          {line}
        </Bubble>
        <Guide pose={pose} size={132} className="lk-guide" peek={!out} />
      </div>

      <div className="lk-table">
        <div className="lk-card" key={item.id}>
          {phase.step === 'reveal' && phase.ok && (
            <div className="lk-confetti" aria-hidden>
              {CONFETTI.map((i) => (
                <i key={i} style={{ '--i': i } as React.CSSProperties} />
              ))}
            </div>
          )}
          {phase.step === 'reveal' && (
            <span className={`lk-stamp ${phase.ok ? 'good' : 'bad'}`} aria-hidden>
              <Icon name={phase.ok ? 'check' : 'cross'} size={30} />
            </span>
          )}
          <RichScene context={item.context}>
            {phase.step === 'reveal' && item.kind === 'error' ? (
              <KnockFix item={item} ok={phase.ok} />
            ) : (
              <p className="sentence">
                {words.map((w, i) => {
                  const cls = [
                    'word',
                    showSpan && inSpan(i) ? (phase.step === 'fix' && phase.foundIt ? 'hit' : 'miss') : '',
                    tapped === i && !finds(i) && phase.step !== 'spot' ? 'wrongtap' : '',
                  ].join(' ')
                  return (
                    <button
                      key={i}
                      className={cls}
                      onClick={() => onWord(i)}
                      disabled={phase.step !== 'spot'}
                      style={{ '--w': i } as React.CSSProperties}
                    >
                      {w}
                    </button>
                  )
                })}
              </p>
            )}
          </RichScene>
        </div>
      </div>

      <div className="lk-gap low" aria-hidden />
      <div className="lk-actions">
        {phase.step === 'spot' && (
          <button className="ghost lk-ok" onClick={onLooksGood}>
            <Icon name="ok" size={22} /> Looks good
          </button>
        )}
        {phase.step === 'fix' && item.kind === 'error' && (
          <div className="pills" ref={showAll}>
            {options.map((o, n) => (
              <button key={o} className="pill" onClick={() => onPick(o)} style={{ '--n': n } as React.CSSProperties}>
                {o}
              </button>
            ))}
          </div>
        )}
        {phase.step === 'reveal' && (
          <div className={`lk-reveal ${phase.ok ? 'good' : 'bad'}`}>
            <span className="tag">{PATTERN_NAMES[item.pattern]}</span>
            <p className="lk-rule">{item.rule}</p>
            {item.kind === 'clean' && !phase.ok && tapped !== null && (
              <p className="yours">
                You tapped <b>{words[tapped].replace(/[.,!?;:]+$/, '')}</b>. It's right as it is.
              </p>
            )}
            {item.kind === 'error' && phase.picked && <YourPick item={item} picked={phase.picked} foundIt={!!phase.foundIt} />}
            {item.kind === 'error' && (
              <div className="pair">
                <p className="pair-wrong">
                  <i>
                    <Icon name="cross" size={12} label="wrong" />
                  </i>
                  {item.example.wrong}
                </p>
                <p className="pair-right">
                  <i>
                    <Icon name="check" size={12} label="right" />
                  </i>
                  {item.example.right}
                </p>
              </div>
            )}
            <div className="lk-next">
              <button className="primary" onClick={next} ref={focusStill}>
                {index === total - 1 ? 'See my round' : 'Next'}
              </button>
            </div>
            <Report item={item.id} />
          </div>
        )}
      </div>
    </div>
  )
}

/** The fix lands: the wrong word is knocked up out of the line, the right one drops into its place. */
function KnockFix({ item, ok }: { item: ErrorItem; ok: boolean }) {
  const [before, after] = item.wrong.split(item.error)
  return (
    <p className="sentence lk-fixed" aria-label={item.correct}>
      {before}
      <span className="knock-slot">
        <s className="knock">{item.error}</s>
        <b className={`drop ${ok ? 'good' : ''}`}>{item.fix}</b>
      </span>
      {after}
    </p>
  )
}

/** What was wrong with the player's own answer, not just what the right one is. */
function YourPick({ item, picked, foundIt }: { item: ErrorItem; picked: string; foundIt: boolean }) {
  const at = item.distractors.indexOf(picked)
  if (at >= 0)
    return (
      <p className="yours">
        <s>{picked}</s> {item.why[at]}
      </p>
    )
  return foundIt ? null : <p className="yours">Right fix. It still counts as a miss, because you didn't spot the slip first.</p>
}

/** Focus the button without scrolling to it, so the explanation above it isn't skipped. */
export const focusStill = (el: HTMLElement | null) => el?.focus({ preventScroll: true })

/** On a small screen the last options can sit under the fold: bring them all into view. */
const showAll = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' })

/** Progress through the round, and the run of right answers. `ok` is null until this sentence is answered. */
export function Hud({ index, total, streak, ok }: { index: number; total: number; streak: number; ok: boolean | null }) {
  const combo = ok === null ? streak : ok ? streak + 1 : 0
  const broke = ok === false
  return (
    <div className="meta lk-hud">
      <span className="dots" aria-label={`Sentence ${index + 1} of ${total}`}>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} className={i < index ? 'done' : i === index ? 'now' : ''} />
        ))}
      </span>
      {(combo >= 2 || (broke && streak >= 2)) && <Combo n={combo} broke={broke} />}
    </div>
  )
}

/** Right answers in a row, shown next to the progress bar; it pops on a hit and cracks on a miss. */
function Combo({ n, broke }: { n: number; broke: boolean }) {
  return (
    <span className={`combo ${broke ? 'broke' : ''} ${n >= 2 ? 'hot' : ''}`} aria-label={`${n} in a row`} key={n}>
      <Icon name="crystal" size={22} />
      <b>×{n}</b>
    </span>
  )
}

/** One line above a new player's first sentence: what this is and how long it takes. */
export const Intro = () => (
  <p className="lk-intro">
    <b>Cambridge B2 First practice</b>5 sentences · 90 seconds · free
  </p>
)
