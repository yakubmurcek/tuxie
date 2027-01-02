import { useEffect, useRef, useState, type ReactNode } from 'react'
import { trackFelt, type Felt } from './track'

const ANSWERS: { id: Felt; label: string }[] = [
  { id: 'useful', label: 'Yes' },
  { id: 'easy', label: 'Too easy' },
  { id: 'hard', label: 'Too hard' },
  { id: 'no-exam', label: 'No exam' },
]

/**
 * One question after the very first round: one tap, once, and it never blocks the next round. It stands where Tuxie
 * does on this screen, so "Another 5" and the reminder stay in view. Once answered, he is back with `after`.
 */
export function FeltAsk({ onAnswer, after }: { onAnswer: () => void; after: ReactNode }) {
  const [done, setDone] = useState(false)
  const thanks = useRef<HTMLDivElement>(null)
  // The tapped button disappears, so hand the focus to what replaced it.
  useEffect(() => {
    if (done) thanks.current?.focus()
  }, [done])
  if (done)
    return (
      <div ref={thanks} tabIndex={-1} className="felt-after">
        {after}
      </div>
    )
  return (
    <section className="felt" role="group" aria-labelledby="felt-q">
      <b id="felt-q">Useful for your exam?</b>
      <div>
        {ANSWERS.map((a) => (
          <button
            type="button"
            key={a.id}
            onClick={() => {
              trackFelt(a.id)
              onAnswer()
              setDone(true)
            }}
          >
            {a.label}
          </button>
        ))}
      </div>
    </section>
  )
}
