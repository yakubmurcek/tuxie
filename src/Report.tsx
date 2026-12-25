import { useEffect, useRef, useState } from 'react'
import { trackReport, type ReportReason } from './track'

const REASONS: { id: ReportReason; label: string }[] = [
  { id: 'also-right', label: 'My answer is right too' },
  { id: 'unnatural', label: 'Sounds unnatural' },
  { id: 'rule-unclear', label: "I don't get the rule" },
]

/** One quiet line under the answer: a wrong sentence costs trust, so telling us takes two taps. */
export function Report({ item }: { item: string }) {
  const [state, setState] = useState<'closed' | 'open' | 'sent'>('closed')
  const panel = useRef<HTMLElement>(null)
  // The tapped button disappears, so hand the focus to what replaced it.
  useEffect(() => {
    if (state !== 'closed') panel.current?.focus()
  }, [state])
  if (state === 'sent')
    return (
      <p className="report" role="status" tabIndex={-1} ref={panel as React.RefObject<HTMLParagraphElement>}>
        Thanks, we will check this one.
      </p>
    )
  if (state === 'closed')
    return (
      <button type="button" className="report-open" onClick={() => setState('open')}>
        Something wrong here?
      </button>
    )
  return (
    <div className="report" tabIndex={-1} ref={panel as React.RefObject<HTMLDivElement>} role="group" aria-label="What is wrong?">
      {REASONS.map((r) => (
        <button
          type="button"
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
