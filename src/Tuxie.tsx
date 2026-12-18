/** Moods of the classic look. */
export type Mood = 'idle' | 'think' | 'happy' | 'sad' | 'cheer'
/** Poses of Tuxie the guide (the ?look= variants): each has its own body, entrance and exit. */
export type Pose = 'watch' | 'point' | 'jump' | 'cheer' | 'wince' | 'think'
export type Layer = 'all' | 'body' | 'front'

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
 * With `posed`, it draws the guide (SlimTuxie) in one of the six poses instead.
 */
export function Tuxie({
  mood = 'idle',
  size = 64,
  className = '',
  posed = false,
  layer = 'all',
}: {
  mood?: Mood | Pose
  size?: number
  className?: string
  posed?: boolean
  /** Guide only: draw everything, only the body, or only the flippers (stacked in front of a card). */
  layer?: Layer
}) {
  if (posed) return <SlimTuxie pose={mood as Pose} size={size} className={className} layer={layer} />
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
        {wings}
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
      </g>
    </svg>
  )
}

/**
 * The guide's drawing: a slimmer, egg-shaped Tuxie with crisp flat shapes. Flippers sit on top of
 * the body (so he can point, cover his eyes or hold his chin) and rotate from the shoulder in CSS.
 */
function SlimTuxie({ pose, size, className, layer }: { pose: Pose; size: number; className: string; layer: Layer }) {
  const eyes = EYES[pose]
  const [dx, dy] = eyes === 'look' ? [-2.5, 1.5] : eyes === 'up' ? [2, -2.5] : [0, 0]
  const open = pose === 'cheer' || pose === 'jump'
  return (
    <svg className={`tuxie posed slim ${pose} ${className}`} width={size} height={size} viewBox="0 0 120 120" aria-hidden focusable="false">
      <g className="tx-body">
        {layer !== 'front' && (
          <>
        <ellipse className="tx-foot" cx="49" cy="114" rx="10" ry="4.5" />
        <ellipse className="tx-foot" cx="71" cy="114" rx="10" ry="4.5" />
        <path className="tx-coat" d="M60 8C82 8 92 32 92 60C92 92 80 113 60 113C40 113 28 92 28 60C28 32 38 8 60 8Z" />
        <path className="tx-tuft" d="M56 10Q59 1 66 5Q61 6 61 11Z" />
        <ellipse className="tx-belly" cx="60" cy="82" rx="21" ry="27" />
        <circle className="tx-belly" cx="49" cy="44" r="13" />
        <circle className="tx-belly" cx="71" cy="44" r="13" />
        <ellipse className="tx-belly" cx="60" cy="56" rx="19" ry="11" />
        {eyes === 'happy' ? (
          <g className="tx-eyes-happy">
            <path d="M45 47Q50 41 55 47" />
            <path d="M65 47Q70 41 75 47" />
          </g>
        ) : eyes === 'squeeze' ? (
          <g className="tx-eyes-happy">
            <path d="M46 42L53 46L46 50" />
            <path d="M74 42L67 46L74 50" />
          </g>
        ) : (
          <g className="tx-eyes">
            <circle cx={50 + dx} cy={45 + dy} r="5.2" />
            <circle cx={70 + dx} cy={45 + dy} r="5.2" />
            <circle className="tx-glint" cx={51.8 + dx} cy={43.2 + dy} r="1.7" />
            <circle className="tx-glint" cx={71.8 + dx} cy={43.2 + dy} r="1.7" />
          </g>
        )}
        {pose === 'wince' && (
          <g className="tx-brows">
            <path d="M45 37L54 34" />
            <path d="M75 37L66 34" />
          </g>
        )}
        {pose === 'think' && (
          <g className="tx-brows">
            <path d="M46 36Q50 33 55 35" />
          </g>
        )}
        {(open || pose === 'wince') && (
          <g className="tx-cheeks">
            <ellipse cx="43" cy="55" rx="3.6" ry="2.4" />
            <ellipse cx="77" cy="55" rx="3.6" ry="2.4" />
          </g>
        )}
        <path className="tx-beak" d={open ? 'M53 54Q60 51 67 54Q60 66 53 54Z' : 'M54 55Q60 51.5 66 55Q60 61 54 55Z'} />
        <path className="tx-scarf" d="M30 66Q60 78 90 66L90.5 73Q60 86 29.5 73Z" />
        <path className="tx-scarf tx-scarf-tail" d="M72 77L81 75L83 90L74 89Z" />
          </>
        )}
        {layer !== 'body' && (
          <>
        <g className="tx-wing tx-wing-l">
          <ellipse cx="27" cy="74" rx="6.5" ry="18" transform="rotate(14 27 74)" />
        </g>
        <g className="tx-wing tx-wing-r">
          <ellipse cx="93" cy="74" rx="6.5" ry="18" transform="rotate(-14 93 74)" />
        </g>
          </>
        )}
      </g>
    </svg>
  )
}
