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
  plus: <path d="M12 5v14M5 12h14" />,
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

/**
 * Larger objects that set the scene behind a round (work desk, friends, home, travel): same
 * stroke style on a 48px grid, two of them per theme so the backdrop stays calm.
 */
const OBJECTS = {
  laptop: (
    <>
      <rect className="ic-tint" x="10" y="10" width="28" height="19" rx="3" />
      <path d="M6 34h36l-3 4H9z" />
    </>
  ),
  mug: (
    <>
      <path className="ic-tint" d="M10 16h20v14a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7z" />
      <path d="M30 19h3a5 5 0 0 1 0 10h-3M16 6c-1.5 2 1.5 3 0 5M23 6c-1.5 2 1.5 3 0 5" />
    </>
  ),
  phone: (
    <>
      <rect className="ic-tint" x="14" y="5" width="20" height="38" rx="5" />
      <path d="M21 9h6M22 38h4" />
    </>
  ),
  headphones: (
    <>
      <path d="M9 30v-6a15 15 0 0 1 30 0v6" />
      <rect className="ic-tint" x="7" y="28" width="8" height="12" rx="3" />
      <rect className="ic-tint" x="33" y="28" width="8" height="12" rx="3" />
    </>
  ),
  plant: (
    <>
      <path className="ic-tint" d="M15 30h18l-3 12H18z" />
      <path d="M24 30V16M24 22c-6 0-9-4-9-9 5 0 9 3 9 9zM24 19c5 0 8-3 8-8-5 0-8 3-8 8z" />
    </>
  ),
  key: (
    <>
      <circle className="ic-tint" cx="15" cy="24" r="8" />
      <path d="M23 24h18M35 24v6M40 24v4" />
    </>
  ),
  plane: <path className="ic-tint" d="M6 27 42 12c2-1 3 1 1 3L28 26l-5 13-4-1 1-10-9 3-3 5-3-1 2-7z" />,
  suitcase: (
    <>
      <rect className="ic-tint" x="8" y="15" width="32" height="24" rx="4" />
      <path d="M18 15v-5h12v5M17 15v24M31 15v24" />
    </>
  ),
} satisfies Record<string, ReactNode>

export type ObjectName = keyof typeof OBJECTS

export function SceneObject({ name, size = 56 }: { name: ObjectName; size?: number }) {
  return (
    <svg
      className="obj"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      {OBJECTS[name]}
    </svg>
  )
}
