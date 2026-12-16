/** Moods of the classic look. */
export type Mood = 'idle' | 'think' | 'happy' | 'sad' | 'cheer'
/** Poses of Tuxie the guide (the ?look= variants): each has its own body, entrance and exit. */
export type Pose = 'watch' | 'point' | 'jump' | 'cheer' | 'wince' | 'think'

type Eyes = 'open' | 'look' | 'up' | 'happy' | 'squeeze'
const EYES: Record<Mood | Pose, Eyes> = {
  idle: 'open',
  sad: 'open',
  watch: 'look',
  point: 'look',
  think: 'up',
  happy: 'happy',
  cheer: 'happy',
  jump: 'happy',
  wince: 'squeeze',
}

/**
 * Tuxie the penguin, drawn inline so it costs no request. The mood only changes the face and
 * which CSS animation runs (hop, droop, cheer); it is decoration, hidden from screen readers.
 * With `posed`, the flippers sit on top of the body so he can point, cover his eyes or hold his chin.
 */
export function Tuxie({
  mood = 'idle',
  size = 64,
  className = '',
  posed = false,
}: {
  mood?: Mood | Pose
  size?: number
  className?: string
  posed?: boolean
}) {
  const eyes = EYES[mood]
  const smiling = eyes === 'happy'
  const wings = (
    <>
      <g className="tx-wing tx-wing-l">
        <ellipse cx="22" cy="76" rx="9" ry="21" transform="rotate(18 22 76)" />
      </g>
      <g className="tx-wing tx-wing-r">
        <ellipse cx="98" cy="76" rx="9" ry="21" transform="rotate(-18 98 76)" />
      </g>
    </>
  )
  // Pupils: straight ahead, glancing down-left at the card, or up while thinking.
  const [dx, dy] = eyes === 'look' ? [-3, 2] : eyes === 'up' ? [2, -3] : [0, 0]
  return (
    <svg
      className={`tuxie ${mood} ${posed ? 'posed' : ''} ${className}`}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden
      focusable="false"
    >
      <g className="tx-body">
        <ellipse className="tx-foot" cx="45" cy="110" rx="13" ry="6" />
        <ellipse className="tx-foot" cx="75" cy="110" rx="13" ry="6" />
        {!posed && wings}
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
        ) : eyes === 'squeeze' ? (
          <g className="tx-eyes-happy">
            <path d="M42 47 L51 51 L42 55" />
            <path d="M78 47 L69 51 L78 55" />
          </g>
        ) : (
          <g className="tx-eyes">
            <circle cx={48 + dx} cy={51 + dy} r="5.5" />
            <circle cx={72 + dx} cy={51 + dy} r="5.5" />
            <circle className="tx-glint" cx={50 + dx} cy={49 + dy} r="1.8" />
            <circle className="tx-glint" cx={74 + dx} cy={49 + dy} r="1.8" />
          </g>
        )}
        {(mood === 'sad' || mood === 'wince') && (
          <g className="tx-brows">
            <path d="M41 45 L53 40" />
            <path d="M79 45 L67 40" />
          </g>
        )}
        {mood === 'think' && posed && (
          <g className="tx-brows">
            <path d="M42 41 Q47 37 53 40" />
          </g>
        )}
        {(smiling || mood === 'wince') && (
          <g className="tx-cheeks">
            <ellipse cx="39" cy="62" rx="5" ry="3.2" />
            <ellipse cx="81" cy="62" rx="5" ry="3.2" />
          </g>
        )}
        <path
          className="tx-beak"
          d={
            mood === 'cheer' || mood === 'jump'
              ? 'M51 59 Q60 55 69 59 Q60 74 51 59Z'
              : mood === 'wince'
                ? 'M53 61 Q60 57 67 61 Q60 66 53 61Z'
                : 'M52 60 Q60 55 68 60 Q60 69 52 60Z'
          }
        />
        <path className="tx-scarf" d="M26 74 Q60 88 94 74 L95 83 Q60 98 25 83Z" />
        <path className="tx-scarf tx-scarf-tail" d="M76 86 L88 84 L90 102 L79 100Z" />
        {posed && wings}
      </g>
    </svg>
  )
}
