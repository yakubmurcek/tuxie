import { useEffect, useState, type ReactNode } from 'react'
import { reducedMotion } from './look'
import { Tuxie, type Pose } from './Tuxie'

const EXIT_MS = 200

/**
 * Tuxie as the guide: when his pose changes, the old pose plays its exit move, then the new one
 * plays its entrance (each pose has its own pair in CSS). Reduced motion swaps instantly.
 */
export function Guide({ pose, size = 120, className = '' }: { pose: Pose; size?: number; className?: string }) {
  const [shown, setShown] = useState(pose)
  const leaving = pose !== shown
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => setShown(pose), reducedMotion() ? 0 : EXIT_MS)
    return () => clearTimeout(t)
  }, [pose, leaving])

  return (
    <div className={`guide ${className}`} data-pose={shown} aria-hidden>
      <div className={`guide-body pose-${shown} ${leaving ? 'out' : 'in'}`} key={shown}>
        <Tuxie mood={shown} posed size={size} />
      </div>
      <span className="guide-shadow" />
    </div>
  )
}

/** What Tuxie says. A new `say` key pops the bubble in again. */
export function Bubble({ children, say, className = '' }: { children: ReactNode; say: string; className?: string }) {
  return (
    <div className={`bubble ${className}`} key={say} role="status">
      {children}
    </div>
  )
}
