import { useEffect, useState, type ReactNode } from 'react'
import { reducedMotion } from './look'
import { Tuxie, type Pose } from './Tuxie'

const EXIT_MS = 200

/**
 * Tuxie as the guide: when his pose changes, the old pose plays its exit move, then the new one
 * plays its entrance (each pose has its own pair in CSS). Reduced motion swaps instantly.
 */
export function Guide({
  pose,
  size = 120,
  className = '',
  peek = false,
}: {
  pose: Pose
  size?: number
  className?: string
  /** Hiding behind a card: his flippers are drawn again on a layer in front of it, resting on its edge. */
  peek?: boolean
}) {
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
        <Tuxie mood={shown} posed size={size} layer={peek ? 'body' : 'all'} />
      </div>
      {peek && (
        <div className={`guide-body guide-front pose-${shown} ${leaving ? 'out' : 'in'}`} key={`f-${shown}`}>
          <Tuxie mood={shown} posed size={size} layer="front" />
        </div>
      )}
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
