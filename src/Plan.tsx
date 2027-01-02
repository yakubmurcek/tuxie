import { useState } from 'react'
import { Tuxie } from './Tuxie'
import { daysToExam, localDay, type Progress } from './progress'
import { packPlace } from './carry'
import { Remind } from './Remind'
import { Week } from './Results'

const TIMES = ['07:00', '08:00', '12:30', '16:00', '18:00', '20:00', '21:30']
/** Without an exam date the reminder stops by itself after this many days. */
const DEFAULT_DAYS = 30

/** The exam date, the days left, the weekly goal and a daily reminder in the player's own calendar. */
export function Plan({ progress, onExamDate }: { progress: Progress; onExamDate: (date: string | undefined) => void }) {
  const [time, setTime] = useState('18:00')
  const today = localDay()
  const days = daysToExam(progress)
  const ahead = days !== null && days >= 0

  const reminder = () => {
    const last = new Date()
    last.setDate(last.getDate() + DEFAULT_DAYS)
    return { from: today, until: ahead ? progress.examDate! : localDay(last), time, back: packPlace(progress) }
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
        <Remind reminder={reminder}>Remind me</Remind>
      </div>
      <small>In your own calendar, {ahead ? 'until your exam' : `for ${DEFAULT_DAYS} days`}.</small>
    </section>
  )
}
