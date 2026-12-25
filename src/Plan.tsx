import { useState } from 'react'
import { Tuxie } from './Tuxie'
import { daysToExam, localDay, type Progress } from './progress'
import { googleUrl } from './reminder'
import { Week } from './Results'
import { track } from './track'

const TIMES = ['07:00', '08:00', '12:30', '16:00', '18:00', '20:00', '21:30']
/** Without an exam date the reminder stops by itself after this many days. */
const DEFAULT_DAYS = 30

/** The exam date, the days left, the weekly goal and a daily reminder in the player's own calendar. */
export function Plan({ progress, onExamDate }: { progress: Progress; onExamDate: (date: string | undefined) => void }) {
  const [time, setTime] = useState('18:00')
  const today = localDay()
  const days = daysToExam(progress)
  const ahead = days !== null && days >= 0

  const remind = () => {
    const last = new Date()
    last.setDate(last.getDate() + DEFAULT_DAYS)
    const r = { from: today, until: ahead ? progress.examDate! : localDay(last), time }
    track('reminder')
    if (/android/i.test(navigator.userAgent)) window.open(googleUrl(r, location.origin), '_blank', 'noopener')
    else location.assign(`/api/reminder?${new URLSearchParams({ ...r })}`)
  }

  return (
    <section className="card plan">
      <div className="spots-head">
        <h2 className="ph-mask">{days === null ? 'When is your exam?' : days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} to go` : days === 0 ? 'Exam day. Good luck!' : 'How did it go?'}</h2>
        <Tuxie mood="happy" size={44} />
      </div>
      <label className="plan-row">
        <span>Exam date</span>
        <input type="date" value={progress.examDate ?? ''} onChange={(e) => onExamDate(e.target.value || undefined)} />
      </label>
      <Week progress={progress} />
      <div className="plan-row">
        <label>
          <span>Every day at</span>
          <select value={time} onChange={(e) => setTime(e.target.value)}>
            {TIMES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <button className="ghost" onClick={remind}>
          Remind me
        </button>
      </div>
      <small>Adds a reminder to your own calendar{ahead ? ' until your exam' : ` for ${DEFAULT_DAYS} days`}. No email needed.</small>
    </section>
  )
}
