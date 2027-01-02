import type { ReactNode } from 'react'

/**
 * Tuxie's own icon set, used instead of system emoji: one 24px grid, 2px round strokes in
 * currentColor, with an optional soft tint fill. Decorative unless a label is given.
 */
const PATHS = {
  check: <path d="M5 12.5 10 17.5 19 7" />,
  cross: <path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" />,
  ok: (
    <>
      <circle className="ic-tint" cx="12" cy="12" r="9" />
      <path d="M7.8 12.4 10.8 15.4 16.4 9" />
    </>
  ),
  mail: (
    <>
      <rect className="ic-tint" x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M4 7.5 12 13l8-5.5" />
    </>
  ),
  send: <path d="M4.5 12.2 19.5 5l-5.2 14.5-2.8-6.2zM11.5 13.3 19.5 5" />,
  clip: <path d="M15.5 8.5 9.2 14.8a2 2 0 0 0 2.8 2.8l6.6-6.6a4 4 0 0 0-5.7-5.7L6.3 11.9a6 6 0 0 0 8.5 8.5l4.7-4.7" />,
  back: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  hash: <path d="M9.5 4 7.5 20M16.5 4l-2 16M4.5 9h16M3.5 15h16" />,
  mic: (
    <>
      <rect className="ic-tint" x="8.5" y="3" width="7" height="11.5" rx="3.5" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" />
    </>
  ),
  crystal: (
    <>
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
      <path d="m9.5 4.5 2.5 2.5 2.5-2.5M9.5 19.5l2.5-2.5 2.5 2.5" />
    </>
  ),
  smile: (
    <>
      <path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z" className="ic-tint" />
      <path d="M8.5 14.2a4.5 4.5 0 0 0 7 0M9 9.5v.5M15 9.5v.5" />
    </>
  ),
  chevron: <path d="M6.5 9.5 12 15l5.5-5.5" />,
  play: <path d="M7.5 5v14l11-7z" fill="currentColor" />,
  arrow: <path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5" />,
  share: <path d="M12 15V4M7.5 8 12 3.5 16.5 8M5 12.5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-5.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  lock: (
    <>
      <rect className="ic-tint" x="5" y="10.5" width="14" height="10" rx="3" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  bell: (
    <>
      <path className="ic-tint" d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M10 20.5h4" />
    </>
  ),
  again: <path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4.5 4.5v4h4" />,
  more: <path d="M6 12h.01M12 12h.01M18 12h.01" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, label, className = '' }: { name: IconName; size?: number; label?: string; className?: string }) {
  return (
    <svg
      className={`ic ic-${name} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
}
