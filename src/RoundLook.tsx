import { useEffect, useState } from 'react'
import { HINT_DELAY_MS, hintFor } from './coach'
import { Bubble, Guide } from './Guide'
import { Icon } from './Icons'
import type { ErrorItem, Item } from './items/types'
import { lineFor } from './lines'
import { reducedMotion, type Look } from './look'
import { PATTERN_NAMES } from './progress'
import { RichScene } from './Scene'
import type { Pose } from './Tuxie'
import { useRound } from './useRound'

const CONFETTI = Array.from({ length: 14 }, (_, i) => i)
const LEAVE_MS = 360

interface Props {
  look: Look
  item: Item
  firstEver?: boolean
  index: number
  total: number
  /** Right answers in a row before this sentence (the combo). */
  streak: number
  onDone: (ok: boolean) => void
}

/** Small stable number per sentence, so reactions vary between sentences but not on reload. */
const flip = (id: string) => [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 === 0

/**
 * One sentence in the ?look= designs. Same flow as the classic round (useRound), drawn around
 * Tuxie: he watches, points, hints when the player hesitates, reacts, then explains the rule.
 */
export function RoundLook({ look, item, firstEver, index, total, streak, onDone }: Props) {
  const { phase, tapped, words, inSpan, options, tapWord, looksGood, pick, clear } = useRound(item)
  const [hint, setHint] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (phase.step !== 'spot') return
    const t = setTimeout(() => setHint(true), HINT_DELAY_MS)
    return () => clearTimeout(t)
  }, [phase.step])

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

  let say: string
  let line
  if (phase.step === 'spot') {
    say = hinting ? 'hint' : 'spot'
    line = hinting ? hintFor(item) : lineFor(firstEver ? 'first' : streak >= 2 ? 'spotStreak' : 'spot', item.id)
  } else if (phase.step === 'fix') {
    say = phase.foundIt ? 'found' : 'missed'
    line = lineFor(phase.foundIt ? 'found' : 'missed', item.id)
  } else {
    say = phase.ok ? 'right' : 'wrong'
    const moment = item.kind === 'clean' ? (phase.ok ? 'cleanRight' : 'cleanWrong') : phase.ok ? 'right' : 'wrong'
    line = (
      <>
        <b className="bubble-react">{lineFor(moment, item.id)}</b>
        <span className="bubble-rule">{item.rule}</span>
      </>
    )
  }

  const result = phase.step === 'reveal' ? (phase.ok ? 'is-right' : 'is-wrong') : ''
  const combo = phase.step === 'reveal' ? (phase.ok ? streak + 1 : 0) : streak
  const showSpan = phase.step !== 'spot' && item.kind === 'error'

  return (
    <div
      className={`lk-round step-${phase.step} ${result} ${hinting ? 'hinting' : ''} ${leaving ? 'leaving' : ''}`}
    >
      <div className="meta lk-hud">
        <span className="dots" aria-label={`Sentence ${index + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < index ? 'done' : i === index ? 'now' : ''} />
          ))}
        </span>
        {look === 'b' && <Combo n={combo} broke={phase.step === 'reveal' && !phase.ok && streak > 0} />}
      </div>

      <div className="lk-coach">
        <Guide pose={pose} size={look === 'c' ? 150 : look === 'b' ? 124 : 124} className="lk-guide" />
        <Bubble say={`${item.id}.${say}`} className="lk-bubble">
          {line}
        </Bubble>
      </div>

      <div className="lk-table">
        {look === 'a' && (
          <div className="lk-deck" aria-hidden>
            {Array.from({ length: Math.min(3, total - index - 1) }, (_, i) => (
              <i key={i} style={{ '--k': i + 1 } as React.CSSProperties} />
            ))}
          </div>
        )}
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
                    tapped === i && !inSpan(i) && phase.step !== 'spot' ? 'wrongtap' : '',
                  ].join(' ')
                  return (
                    <button
                      key={i}
                      className={cls}
                      onClick={() => tapWord(i)}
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

      <div className="lk-actions">
        {phase.step === 'spot' && (
          <button className="ghost lk-ok" onClick={looksGood}>
            <Icon name="ok" size={22} /> Looks good
          </button>
        )}
        {phase.step === 'fix' && item.kind === 'error' && (
          <div className="pills">
            {options.map((o, n) => (
              <button key={o} className="pill" onClick={() => pick(o)} style={{ '--n': n } as React.CSSProperties}>
                {o}
              </button>
            ))}
          </div>
        )}
        {phase.step === 'reveal' && (
          <div className={`lk-reveal ${phase.ok ? 'good' : 'bad'}`}>
            <span className="tag">{PATTERN_NAMES[item.pattern]}</span>
            {item.kind === 'error' && phase.picked && phase.picked !== item.fix && (
              <p className="yours">
                You picked <s>{phase.picked}</s>
              </p>
            )}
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
            <button className="primary" onClick={next} autoFocus>
              {index === total - 1 ? 'See my round' : 'Next'}
            </button>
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

/** Look b: right answers in a row, as ice crystals that fill up; a miss cracks them. */
function Combo({ n, broke }: { n: number; broke: boolean }) {
  return (
    <span className={`combo ${broke ? 'broke' : ''} ${n >= 2 ? 'hot' : ''}`} aria-label={`${n} in a row`} key={n}>
      <Icon name="crystal" size={22} />
      <b>×{n}</b>
    </span>
  )
}
