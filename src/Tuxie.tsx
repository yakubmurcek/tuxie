export type Mood = 'idle' | 'think' | 'happy' | 'sad' | 'cheer'

/**
 * Tuxie the penguin, drawn inline so it costs no request. The mood only changes the face and
 * which CSS animation runs (hop, droop, cheer); it is decoration, hidden from screen readers.
 */
export function Tuxie({ mood = 'idle', size = 64, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const smiling = mood === 'happy' || mood === 'cheer'
  return (
    <svg
      className={`tuxie ${mood} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden
      focusable="false"
    >
      <g className="tx-body">
        <ellipse className="tx-foot" cx="45" cy="110" rx="13" ry="6" />
        <ellipse className="tx-foot" cx="75" cy="110" rx="13" ry="6" />
        <g className="tx-wing tx-wing-l">
          <ellipse cx="22" cy="76" rx="9" ry="21" transform="rotate(18 22 76)" />
        </g>
        <g className="tx-wing tx-wing-r">
          <ellipse cx="98" cy="76" rx="9" ry="21" transform="rotate(-18 98 76)" />
        </g>
        <ellipse className="tx-coat" cx="60" cy="64" rx="40" ry="46" />
        <path className="tx-tuft" d="M54 20 Q58 8 66 14 Q61 15 60 21Z" />
        <ellipse className="tx-belly" cx="60" cy="78" rx="27" ry="29" />
        <circle className="tx-belly" cx="47" cy="50" r="14" />
        <circle className="tx-belly" cx="73" cy="50" r="14" />
        <ellipse className="tx-belly" cx="60" cy="58" rx="20" ry="12" />
        {smiling ? (
          <g className="tx-eyes-happy">
            <path d="M41 53 Q47 45 53 53" />
            <path d="M67 53 Q73 45 79 53" />
          </g>
        ) : (
          <g className="tx-eyes">
            <circle cx={mood === 'think' ? 50 : 48} cy={mood === 'think' ? 48 : 51} r="5.5" />
            <circle cx={mood === 'think' ? 74 : 72} cy={mood === 'think' ? 48 : 51} r="5.5" />
            <circle className="tx-glint" cx={mood === 'think' ? 52 : 50} cy={mood === 'think' ? 46 : 49} r="1.8" />
            <circle className="tx-glint" cx={mood === 'think' ? 76 : 74} cy={mood === 'think' ? 46 : 49} r="1.8" />
          </g>
        )}
        {mood === 'sad' && (
          <g className="tx-brows">
            <path d="M41 45 L53 40" />
            <path d="M79 45 L67 40" />
          </g>
        )}
        {smiling && (
          <g className="tx-cheeks">
            <ellipse cx="39" cy="62" rx="5" ry="3.2" />
            <ellipse cx="81" cy="62" rx="5" ry="3.2" />
          </g>
        )}
        <path
          className="tx-beak"
          d={mood === 'cheer' ? 'M51 59 Q60 55 69 59 Q60 74 51 59Z' : 'M52 60 Q60 55 68 60 Q60 69 52 60Z'}
        />
        <path className="tx-scarf" d="M26 74 Q60 88 94 74 L95 83 Q60 98 25 83Z" />
        <path className="tx-scarf tx-scarf-tail" d="M76 86 L88 84 L90 102 L79 100Z" />
      </g>
    </svg>
  )
}
