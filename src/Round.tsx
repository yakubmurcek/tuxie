import type { ErrorItem, Item } from './items/types'
import { PATTERN_NAMES } from './progress'
import { Scene } from './Scene'
import type { Theme } from './themes'
import { Icon } from './Icons'
import { Tuxie, type Mood } from './Tuxie'
import { useRound } from './useRound'

const CONFETTI = Array.from({ length: 16 }, (_, i) => i)

interface Props {
  item: Item
  theme?: Theme | null
  /** The very first sentence a new visitor sees: the prompt also says what Tuxie is for. */
  firstEver?: boolean
  index: number
  total: number
  onDone: (ok: boolean) => void
}

export function Round({ item, firstEver, index, total, onDone }: Props) {
  const { phase, tapped, words, inSpan, options, tapWord, looksGood, pick, clear } = useRound(item)

  const showSpan = phase.step !== 'spot' && item.kind === 'error'
  const mood: Mood =
    phase.step === 'spot' ? 'idle' : phase.step === 'fix' ? (phase.foundIt ? 'happy' : 'think') : phase.ok ? 'happy' : 'sad'
  const result = phase.step === 'reveal' ? (phase.ok ? 'is-right' : 'is-wrong') : ''

  return (
    <>
      <div className="meta">
        <span className="dots" aria-label={`Sentence ${index + 1} of ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < index ? 'done' : i === index ? 'now' : ''} />
          ))}
        </span>
      </div>

    <div className={`coach ${result}`} aria-live="polite">
      <Tuxie mood={mood} size={56} key={mood} />
    <p className="prompt speech">
      {phase.step === 'spot' &&
        (firstEver
          ? 'B2 First coming up? Find the slip an examiner would mark.'
            : 'Tap the mistake, or say it looks good.')}
      {phase.step === 'fix' && (phase.foundIt ? 'Found it. Now fix it:' : 'The mistake is here. Fix it:')}
      {phase.step === 'reveal' && (phase.ok ? 'Nice.' : 'Not quite.')}
    </p>
    </div>
    <div className={`card play ${result}`} key={item.id}>

      {phase.step === 'reveal' && phase.ok && (
        <div className="confetti" aria-hidden>
          {CONFETTI.map((i) => (
            <i key={i} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </div>
      )}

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
        <button className="ghost dock" onClick={looksGood}>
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
        <Reveal item={item} ok={phase.ok} picked={phase.picked} onNext={() => {
            clear()
            onDone(phase.ok)
          }} last={index === total - 1} />
      )}
    </div>
    </>
  )
}

function Reveal({ item, ok, picked, onNext, last }: { item: Item; ok: boolean; picked?: string; onNext: () => void; last: boolean }) {
  return (
    <div className={`reveal ${ok ? 'good' : 'bad'}`}>
      <span className="tag">{PATTERN_NAMES[item.pattern]}</span>
      {item.kind === 'clean' && (
        <p className="fixed">
          <Icon name="ok" size={20} /> This one was already correct.
        </p>
      )}
      {picked && item.kind === 'error' && picked !== item.fix && <p className="yours">You picked “{picked}”.</p>}
      <p className="rule">{item.rule}</p>
      {item.kind === 'error' && (
        <div className="pair">
          <span className="pair-label">Another example</span>
          <p className="pair-wrong">
            <i><Icon name="cross" size={12} label="wrong" /></i> {item.example.wrong}
          </p>
          <p className="pair-right">
            <i><Icon name="check" size={12} label="right" /></i> {item.example.right}
          </p>
        </div>
      )}
      <button className="primary dock" onClick={onNext} autoFocus>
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
