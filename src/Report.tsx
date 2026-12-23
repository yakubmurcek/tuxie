import { useState } from 'react'
import { trackReport, type ReportReason } from './track'

const REASONS: { id: ReportReason; label: string }[] = [
  { id: 'also-right', label: 'My answer is right too' },
  { id: 'unnatural', label: 'Sounds unnatural' },
  { id: 'rule-unclear', label: "I don't get the rule" },
]

/** One quiet line under the answer: a wrong sentence costs trust, so telling us takes two taps. */
export function Report({ item }: { item: string }) {
  const [state, setState] = useState<'closed' | 'open' | 'sent'>('closed')
  if (state === 'sent')
    return (
      <p className="report" role="status">
        Thanks, we will check this one.
      </p>
    )
  if (state === 'closed')
    return (
      <button className="report-open" onClick={() => setState('open')}>
        Something wrong here?
      </button>
    )
  return (
    <div className="report" role="group" aria-label="What is wrong?">
      {REASONS.map((r) => (
        <button
          key={r.id}
          onClick={() => {
            trackReport(item, r.id)
            setState('sent')
          }}
        >
          {r.label}
        </button>
      ))}
    </div>
  )
}
