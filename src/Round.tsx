import { useEffect, useMemo, useState } from 'react'
import type { ErrorItem, Item } from './items/types'
import { spanOf, tokenize } from './items/validate'
import { PATTERN_NAMES } from './progress'
import { Scene } from './Scene'
import type { Theme } from './themes'
import { clearStep, loadStep, saveStep } from './session'

type Phase =
  | { step: 'spot' }
  | { step: 'fix'; foundIt: boolean } // error item: choose the repair
  | { step: 'reveal'; ok: boolean; picked?: string; foundIt?: boolean }

interface Props {
  item: Item
  theme?: Theme | null
  index: number
  total: number
  onDone: (ok: boolean) => void
}

/** Same order every time for the same sentence, so a reload doesn't move the options around. */
function stableShuffle<T>(xs: T[], seed: string): T[] {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 0x5bd1e995)
    const j = (h >>> 0) % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function Round({ item, theme, index, total, onDone }: Props) {
  const [phase, setPhase] = useState<Phase>(() => loadStep(item.id, { step: 'spot' } as Phase))
  const [tapped, setTapped] = useState<number | null>(() => loadStep<number | null>(`${item.id}.tap`, null))
  useEffect(() => saveStep(item.id, phase), [item.id, phase])
  useEffect(() => saveStep(`${item.id}.tap`, tapped), [item.id, tapped])

  const sentence = item.kind === 'error' ? item.wrong : item.sentence
  const words = tokenize(sentence)
  const span = item.kind === 'error' ? spanOf(item.wrong, item.error) : null
  const inSpan = (i: number) => !!span && i >= span[0] && i <= span[1]
  const options = useMemo(
    () => (item.kind === 'error' ? stableShuffle([item.fix, ...item.distractors], item.id) : []),
    [item],
  )

  const tapWord = (i: number) => {
    if (phase.step !== 'spot') return
    setTapped(i)
    if (item.kind === 'clean') setPhase({ step: 'reveal', ok: false })
    else setPhase({ step: 'fix', foundIt: inSpan(i) })
  }

  const looksGood = () => {
    if (phase.step !== 'spot') return
    if (item.kind === 'clean') setPhase({ step: 'reveal', ok: true })
    else setPhase({ step: 'fix', foundIt: false })
  }

  const pick = (option: string) => {
    if (phase.step !== 'fix' || item.kind !== 'error') return
    setPhase({ step: 'reveal', ok: phase.foundIt && option === item.fix, picked: option, foundIt: phase.foundIt })
  }

  const showSpan = phase.step !== 'spot' && item.kind === 'error'

  return (
    <div className="card" key={item.id}>
      <div className="meta">
        <span className="dots" aria-label={`Sentence ${index + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < index ? 'done' : i === index ? 'now' : ''} />
          ))}
        </span>
        {theme && (
          <span className="theme">
            {theme.icon} {theme.title}
          </span>
        )}
      </div>

      <p className="prompt">
        {phase.step === 'spot' && 'Tap the mistake, or say it looks good.'}
        {phase.step === 'fix' && (phase.foundIt ? 'Found it. Now fix it:' : 'The mistake is here. Fix it:')}
        {phase.step === 'reveal' && (phase.ok ? 'Nice.' : 'Not quite.')}
      </p>

      <Scene context={item.context}>
      {phase.step === 'reveal' && item.kind === 'error' ? (
        <Fixed item={item} ok={phase.ok} />
      ) : (
        <p className="sentence" aria-live="polite">
          {words.map((w, i) => {
            const cls = [
              'word',
              showSpan && inSpan(i) ? (phase.step === 'fix' && phase.foundIt ? 'hit' : 'miss') : '',
              tapped === i && !inSpan(i) && phase.step !== 'spot' ? 'wrongtap' : '',
            ].join(' ')
            return (
              <button key={i} className={cls} onClick={() => tapWord(i)} disabled={phase.step !== 'spot'}>
                {w}
              </button>
            )
          })}
        </p>
      )}
      </Scene>

      {phase.step === 'spot' && (
        <button className="ghost" onClick={looksGood}>
          👍 Looks good
        </button>
      )}

      {phase.step === 'fix' && item.kind === 'error' && (
        <div className="pills">
          {options.map((o) => (
            <button key={o} className="pill" onClick={() => pick(o)}>
              {o}
            </button>
          ))}
        </div>
      )}

      {phase.step === 'reveal' && (
        <Reveal item={item} ok={phase.ok} picked={phase.picked} onNext={() => {
            clearStep(item.id)
            clearStep(`${item.id}.tap`)
            onDone(phase.ok)
          }} last={index === total - 1} />
      )}
    </div>
  )
}

function Reveal({ item, ok, picked, onNext, last }: { item: Item; ok: boolean; picked?: string; onNext: () => void; last: boolean }) {
  return (
    <div className={`reveal ${ok ? 'good' : 'bad'}`}>
      <span className="tag">{PATTERN_NAMES[item.pattern]}</span>
      {item.kind === 'clean' && <p className="fixed">✅ This one was already correct.</p>}
      {picked && item.kind === 'error' && picked !== item.fix && <p className="yours">You picked “{picked}”.</p>}
      <p className="rule">{item.rule}</p>
      {item.kind === 'error' && (
        <div className="pair">
          <span className="pair-label">Another example</span>
          <p className="pair-wrong">
            <i aria-label="wrong">✕</i> {item.example.wrong}
          </p>
          <p className="pair-right">
            <i aria-label="right">✓</i> {item.example.right}
          </p>
        </div>
      )}
      <button className="primary" onClick={onNext} autoFocus>
        {last ? 'See my round' : 'Next'}
      </button>
    </div>
  )
}

/** The sentence after answering: the wrong words struck through, the fix in green, shown once. */
function Fixed({ item, ok }: { item: ErrorItem; ok: boolean }) {
  const [before, after] = item.wrong.split(item.error)
  return (
    <p className="sentence fixed-line" aria-live="polite">
      <span>
        {before}
        <s>{item.error}</s> <b className={ok ? 'good' : ''}>{item.fix}</b>
        {after}
      </span>
    </p>
  )
}
