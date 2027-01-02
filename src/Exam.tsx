import { useRef, useState } from 'react'
import { Bubble, Guide } from './Guide'
import { Icon } from './Icons'
import type { Progress } from './progress'
import { Report } from './Report'
import { clearStep, loadStep, saveStep } from './session'
import { countWords, markAnswer, MARKS_EACH, modelAnswer, PER_SET, usesKey, type Transformation } from './transform'
import { buzz } from './useRound'

/** The way into Part 4 practice, on the start and summary screens. */
export function ExamCard({ progress, onStart }: { progress: Progress; onStart: () => void }) {
  const done = progress.exam
  return (
    <section className="card exam-card">
      <span className="tag">Use of English · Part 4</span>
      <h2>Key word transformations</h2>
      <p>
        Type the answer, like in the real paper. {PER_SET} questions, {PER_SET * MARKS_EACH} marks.
        {done && ` So far: ${done.marks} of ${done.outOf} marks.`}
      </p>
      <button className="ghost" onClick={onStart}>
        {done ? `Next ${PER_SET} questions` : 'Try Part 4'}
      </button>
    </section>
  )
}

/** One set of Part 4 questions, then the marks. */
export function ExamSet({
  items,
  index,
  marks,
  onMarked,
  onAgain,
  onRound,
}: {
  items: Transformation[]
  index: number
  marks: number[]
  onMarked: (marks: number) => void
  onAgain: () => void
  onRound: () => void
}) {
  if (index < items.length)
    return <Question key={items[index].id} t={items[index]} n={index + 1} total={items.length} onNext={onMarked} />
  const got = marks.reduce((a, b) => a + b, 0)
  const outOf = items.length * MARKS_EACH
  return (
    <section className="card exam-done">
      <span className="tag">Use of English · Part 4</span>
      <p className="lk-score" aria-label={`${got} of ${outOf} marks`}>
        <span className="count">{got}</span>
        <span>/{outOf}</span>
      </p>
      <p>{got === outOf ? 'Full marks.' : 'Half-right answers earn a mark in the exam too, so always write something.'}</p>
      <button className="primary wide" onClick={onAgain}>
        {`Another ${PER_SET}`}
      </button>
      <button className="ghost wide" onClick={onRound}>
        Try a 90-second round
      </button>
    </section>
  )
}

function Question({ t, n, total, onNext }: { t: Transformation; n: number; total: number; onNext: (marks: number) => void }) {
  // A reload lands on the same question with the same answer, so a checked one can't be answered twice.
  const [saved] = useState(() => loadStep<{ answer: string; marks: 0 | 1 | 2 } | null>(t.id, null))
  const [answer, setAnswer] = useState(saved?.answer ?? '')
  const [marks, setMarks] = useState<0 | 1 | 2 | null>(saved?.marks ?? null)
  const input = useRef<HTMLInputElement>(null)
  const words = countWords(answer)
  const fits = words >= 2 && words <= 5
  const keyed = usesKey(t, answer)
  const ready = fits && keyed

  const finish = (m: 0 | 1 | 2) => {
    setMarks(m)
    saveStep(t.id, { answer, marks: m })
  }

  const check = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ready || marks !== null) return
    input.current?.blur()
    const m = markAnswer(t, answer)
    buzz(m === MARKS_EACH)
    finish(m)
  }

  return (
    <form className="exam" onSubmit={check}>
      <p className="exam-count">
        Question {n} of {total}
      </p>
      <section className="card exam-q">
        <p className="exam-lead">{t.lead}</p>
        <p className="exam-key">
          Use this word, unchanged: <b>{t.key}</b>
        </p>
        <p className="exam-gap">
          {t.before}{' '}
          {marks === null ? (
            <input
              ref={input}
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              aria-label="Your answer, two to five words"
              placeholder="2–5 words"
              maxLength={60}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
            />
          ) : (
            <b className="exam-answer">{modelAnswer(t)}</b>
          )}
          {t.after ? ` ${t.after}` : '.'}
        </p>
      </section>
      {marks === null ? (
        <>
          <p className="exam-rules">
            <span className={fits ? 'ok' : ''}>{fits && '✓ '}{words} of 2–5 words</span>
            <span className={keyed ? 'ok' : ''}>{keyed ? `✓ ${t.key} used` : `${t.key} still missing`}</span>
          </p>
          {words > answer.trim().split(/\s+/).length && <p className="exam-short">Short forms like “haven't” count as two words, as in the exam.</p>}
          <button className="primary wide" disabled={!ready}>
            Check
          </button>
          <button type="button" className="exam-skip" onClick={() => finish(0)}>
            Show me the answer
          </button>
        </>
      ) : (
        <div className="exam-result" aria-live="polite">
          <div className="lk-coach talk">
            <Bubble say={`${t.id}.${marks}`} className="lk-bubble">
              {marks === 2 ? 'Both marks. Clean.' : marks === 1 ? 'Half of it is right: 1 mark.' : 'No marks this time. Look at the pattern.'}
            </Bubble>
            <Guide pose={marks === 2 ? 'cheer' : marks === 1 ? 'point' : 'think'} size={104} className="lk-guide" />
          </div>
          {marks < MARKS_EACH && answer.trim() && (
            <p className="yours">
              You wrote: <b className="ph-mask">{answer.trim()}</b>
            </p>
          )}
          <p className="lk-rule">{t.rule}</p>
          <button type="button" className="primary wide" onClick={() => {
              clearStep(t.id)
              onNext(marks)
            }} autoFocus>
            {n === total ? 'See my marks' : 'Next'} <Icon name="arrow" size={18} />
          </button>
          <Report item={t.id} />
        </div>
      )}
    </form>
  )
}
