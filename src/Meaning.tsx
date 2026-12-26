import { useEffect, useMemo, useRef, useState } from 'react'
import { Bubble, Guide } from './Guide'
import { Icon } from './Icons'
import { POINTS } from './items/points'
import type { MeaningItem } from './items/types'
import { lineFor } from './lines'
import { reducedMotion } from './look'
import { Report } from './Report'
import { focusStill, Hud, Intro, LEAVE_MS } from './RoundLook'
import { RichScene } from './Scene'
import { clearStep, loadStep, saveStep } from './session'
import { trackAnswer } from './track'
import { buzz, stableShuffle } from './useRound'

/** How long the other person "types" before their reply lands. */
const TYPING_MS = 1100

type Side = 'right' | 'other'

interface Props {
  item: MeaningItem
  /** A new player's very first sentence. */
  firstEver?: boolean
  /** The player missed this rule before. */
  again?: boolean
  index: number
  total: number
  streak: number
  /** Tuxie is talking over the screen: keep the keyboard out of the choice behind him. */
  paused?: boolean
  onDone: (ok: boolean) => void
}

/**
 * Two correct sentences, one of them says what the player means. They send one and the other person answers
 * what it really said; afterwards they can look at the reply the other sentence would have got.
 */
export function MeaningRound({ item, firstEver, again, index, total, streak, paused, onDone }: Props) {
  const [picked, setPicked] = useState<Side | null>(() => loadStep<Side | null>(item.id, null))
  const [answered, setAnswered] = useState(picked !== null)
  const [shown, setShown] = useState<Side>(picked ?? 'right')
  const [leaving, setLeaving] = useState(false)
  const order = useMemo(() => stableShuffle<Side>(['right', 'other'], item.id), [item.id])
  const shownAt = useRef(0)
  useEffect(() => {
    shownAt.current = performance.now()
  }, [])

  useEffect(() => {
    if (!picked || answered) return
    const t = setTimeout(
      () => {
        setAnswered(true)
        buzz(picked === 'right')
      },
      reducedMotion() ? 0 : TYPING_MS,
    )
    return () => clearTimeout(t)
  }, [picked, answered])

  const send = (side: Side) => {
    if (picked) return
    setPicked(side)
    setShown(side)
    saveStep(item.id, side)
    const ms = Math.round(performance.now() - shownAt.current)
    const ok = side === 'right'
    trackAnswer({ item: item.id, spot: ok ? 'meant' : 'not-meant', tapped: '', picked: item[side].text, ok, msSpot: ms, msTotal: ms })
  }

  const ok = picked === 'right'
  const next = () => {
    if (!answered || leaving) return
    const go = () => {
      clearStep(item.id)
      onDone(ok)
    }
    if (reducedMotion()) return go()
    setLeaving(true)
    setTimeout(go, LEAVE_MS)
  }

  const line = answered ? lineFor(ok ? 'meantRight' : 'meantWrong', item.id) : lineFor(firstEver ? 'meaningFirst' : again ? 'againRule' : 'meaning', item.id)
  const result = answered ? (ok ? 'is-right' : 'is-wrong') : ''

  return (
    <div className={`lk-round step-${answered ? 'reveal' : 'spot'} mn ${result} side-${answered && !ok ? 'left' : 'right'} ${leaving ? 'leaving' : ''}`} inert={paused}>
      <Hud index={index} total={total} streak={streak} ok={answered ? ok : null} />
      {firstEver && !picked && <Intro />}
      <div className="lk-gap" aria-hidden />
      <div className="lk-coach talk">
        {(!picked || answered) && (
          <Bubble say={`${item.id}.${answered}`} className="lk-bubble">
            {line}
          </Bubble>
        )}
        <Guide pose={answered ? (ok ? 'cheer' : 'wince') : 'watch'} size={132} className="lk-guide" peek />
      </div>

      <div className="lk-table">
        <div className="lk-card">
          {picked ? (
            <RichScene context={item.context} reply={answered ? item[shown].reply : 'typing'}>
              <p className="sentence" key={shown}>
                {item[shown].text}
              </p>
            </RichScene>
          ) : (
            <div className="rs mn-goal">
              <small>{item.context}: what you want to say</small>
              <p>{item.setup}</p>
            </div>
          )}
        </div>
      </div>

      <div className="lk-gap low" aria-hidden />
      <div className="lk-actions">
        {!picked && (
          <div className="pills mn-pills">
            {order.map((side, n) => (
              <button key={side} className="pill" onClick={() => send(side)} style={{ '--n': n } as React.CSSProperties}>
                {item[side].text}
              </button>
            ))}
          </div>
        )}
        {picked && answered && (
          <div className={`lk-reveal ${ok ? 'good' : 'bad'}`}>
            <span className="tag">{POINTS[item.point]}</span>
            <div className="mn-both" role="group" aria-label="See each message and its reply">
              {[picked, picked === 'right' ? ('other' as const) : ('right' as const)].map((side) => (
                <button key={side} className={`mn-side ${side}`} aria-pressed={shown === side} onClick={() => setShown(side)}>
                  <small>
                    {side === picked ? 'You sent' : shown === side ? 'The other one' : 'Tap to see the other reply'}
                    {side === 'right' && <Icon name="check" size={14} label="says what you meant" />}
                  </small>
                  <b>{item[side].text}</b>
                  <span>{item[side].means}</span>
                </button>
              ))}
            </div>
            <p className="lk-rule">{item.rule}</p>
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
