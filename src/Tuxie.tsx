import { useId } from 'react'

/** What Tuxie is doing. Each pose has its own face here and its own flippers and motion in CSS. */
export type Pose = 'idle' | 'happy' | 'watch' | 'point' | 'jump' | 'cheer' | 'wince' | 'think'
export type Layer = 'all' | 'body' | 'front'

type Eyes = 'open' | 'look' | 'up' | 'happy' | 'squeeze'
const EYES: Record<Pose, Eyes> = {
  idle: 'open',
  watch: 'look',
  point: 'look',
  think: 'up',
  happy: 'happy',
  cheer: 'happy',
  jump: 'happy',
  wince: 'squeeze',
}

/** Where the pupils sit: straight ahead, down-left at the card, or up while thinking. */
const LOOK: Record<Eyes, [number, number]> = { open: [0, 0], look: [-2, 1.6], up: [2, -2.4], happy: [0, 0], squeeze: [0, 0] }

const COAT = 'M60 7C81 7 94 21 94.5 41C94.8 51 99 59 100 74C101.5 97 85 113 60 113C35 113 18.5 97 20 74C21 59 25.2 51 25.5 41C26 21 39 7 60 7Z'
const FACE = 'M60 31C54.5 21.5 33.5 21.5 32.5 41.5C31.8 56.5 44 64.5 60 64.5C76 64.5 88.2 56.5 87.5 41.5C86.5 21.5 65.5 21.5 60 31Z'
const BELLY = 'M60 64C79 64 88 77 88 90C88 104 76 110.5 60 110.5C44 110.5 32 104 32 90C32 77 41 64 60 64Z'
const FLIPPER = 'M28.5 62.5C20.5 65 12.5 78 12 90.5C11.8 97.5 17 99.5 21 95C28 87.5 34 77.5 35.2 69.5C36 64 32.8 61.2 28.5 62.5Z'

/**
 * Tuxie the penguin, drawn inline so he costs no request; decoration, hidden from screen readers.
 * One drawing at every size: flat shapes with one soft shade each, lit from the top left. The flippers sit on top
 * of the body and turn from the shoulder, so he can point, cover his eyes or hold on to a card's edge (`layer`).
 */
export function Tuxie({
  mood = 'idle',
  size = 64,
  className = '',
  layer = 'all',
}: {
  mood?: Pose
  size?: number
  className?: string
  /** Everything, only the body, or only the flippers (stacked in front of a card). */
  layer?: Layer
}) {
  const id = useId().replace(/\W/g, '')
  return (
    <svg className={`tuxie ${mood} ${className}`} width={size} height={size} viewBox="0 0 120 120" aria-hidden focusable="false">
      <g className="tx-body">
        {layer !== 'front' && <Body mood={mood} id={id} />}
        {layer !== 'body' && (
          <>
            <g className="tx-wing tx-wing-l">
              <path d={FLIPPER} />
              <path className="tx-rim" d="M15.5 89C16.5 80 21.5 71 27.5 67" />
            </g>
            <g className="tx-wing tx-wing-r">
              <path d={FLIPPER} transform="matrix(-1 0 0 1 120 0)" />
              <path className="tx-rim" d="M104.5 89C103.5 80 98.5 71 92.5 67" />
            </g>
          </>
        )}
      </g>
    </svg>
  )
}

function Body({ mood, id }: { mood: Pose; id: string }) {
  const eyes = EYES[mood]
  const [dx, dy] = LOOK[eyes]
  const open = mood === 'cheer' || mood === 'jump'
  return (
    <>
      <clipPath id={`${id}c`}>
        <path d={COAT} />
      </clipPath>
      <clipPath id={`${id}b`}>
        <path d={BELLY} />
      </clipPath>
      <clipPath id={`${id}f`}>
        <path d={FACE} />
      </clipPath>

      <Foot x={44} />
      <Foot x={76} />

      <path className="tx-coat" d="M56 10C52.5 4 54.5 -2.5 60 -4C59 -0.8 60 1 62 2C64.5 -0.5 68 -0.8 71 1C67.5 2.4 66.4 5.5 66 10Z" />
      <path className="tx-coat" d={COAT} />
      <g clipPath={`url(#${id}c)`}>
        <path className="tx-coat-light" d="M28 46C27 25 41 11.5 58 11C46 16 35.5 27 34 45C33 53 29 53 28 46Z" />
      </g>

      <path className="tx-belly" d={BELLY} />
      <g clipPath={`url(#${id}b)`}>
        <path className="tx-shade" d="M92 60V116H28V98C40 108 74 109 82 90C85 82 84 72 80 60Z" />
      </g>
      <path className="tx-belly" d={FACE} />
      <g clipPath={`url(#${id}f)`}>
        <path className="tx-shade" d="M90 30V68H34C52 65 78 62 83.5 44C84.5 40 84.5 34 83 28Z" />
        <g className={`tx-cheeks ${open || mood === 'happy' || mood === 'wince' ? 'warm' : ''}`}>
          <ellipse cx="40" cy="53.5" rx="5" ry="3.4" />
          <ellipse cx="80" cy="53.5" rx="5" ry="3.4" />
        </g>
      </g>

      {eyes === 'happy' ? (
        <g className="tx-lines">
          <path d="M41.5 45.5C43 39.5 51 39.5 52.5 45.5" />
          <path d="M67.5 45.5C69 39.5 77 39.5 78.5 45.5" />
        </g>
      ) : eyes === 'squeeze' ? (
        <g className="tx-lines">
          <path d="M42.5 39.5L51 43.5L42.5 47.5" />
          <path d="M77.5 39.5L69 43.5L77.5 47.5" />
        </g>
      ) : (
        <g className="tx-eyes">
          {[47.5, 72.5].map((x) => (
            <g key={x}>
              <ellipse cx={x + dx} cy={43 + dy} rx="5.6" ry="6.6" />
              <circle className="tx-glint" cx={x + dx - 1.7} cy={40.4 + dy} r="2.2" />
              <circle className="tx-glint" cx={x + dx + 2} cy={45.6 + dy} r="1.1" />
            </g>
          ))}
        </g>
      )}
      {mood === 'think' && (
        <g className="tx-lines thin">
          <path d="M43 31.5C45.5 29 50 29 52 31" />
          <path d="M68.5 33.5C71 32.8 75 33.2 77 34.8" />
        </g>
      )}

      {open ? (
        <>
          <path className="tx-mouth" d="M53 51.5C56 50.5 64 50.5 67 51.5C67 58.5 64 62 60 62C56 62 53 58.5 53 51.5Z" />
          <path className="tx-tongue" d="M55.8 59.2C58 56.8 62 56.8 64.2 59.2C63 61.2 61.6 62 60 62C58.4 62 57 61.2 55.8 59.2Z" />
          <path className="tx-beak" d="M51.5 52C52.5 48.5 57 46.8 60 46.8C63 46.8 67.5 48.5 68.5 52C66 54.2 54 54.2 51.5 52Z" />
        </>
      ) : (
        <>
          <path className="tx-beak-low" d="M54.5 52.5H65.5C64.5 56.5 62.5 58 60 58C57.5 58 55.5 56.5 54.5 52.5Z" />
          <path className="tx-beak" d="M52 52C53 48.6 57 47 60 47C63 47 67 48.6 68 52C65.5 54.6 54.5 54.6 52 52Z" />
        </>
      )}

      <g className="tx-scarf-tail">
        <path className="tx-scarf-back" d="M71 72L79.5 70.5L85.5 89.5C83 92.5 79 93.5 75.5 92.5Z" />
        <path className="tx-scarf-line" d="M77 85.5L83.8 83.8" />
      </g>
      <path className="tx-scarf" d="M25.5 57.5C40 69.5 80 69.5 94.5 57.5C97.5 58.5 99.5 64 98.5 67.5C84 81 36 81 21.5 67.5C20.5 64 22.5 58.5 25.5 57.5Z" />
      <path className="tx-scarf-back" d="M21.5 67.5C36 81 84 81 98.5 67.5C98.7 66.5 98.7 65.3 98.4 64C83 76 37 76 21.6 64C21.3 65.3 21.3 66.5 21.5 67.5Z" />
      <rect className="tx-scarf tx-knot" x="69.5" y="63.5" width="12.5" height="12.5" rx="5" transform="rotate(-14 75.7 69.7)" />
    </>
  )
}

/** A webbed foot with three soft toes. */
const Foot = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path className="tx-beak-low" d="M-13 113.5C-13 107 -7 103.5 0 103.5C7 103.5 13 107 13 113.5C13 118 7.5 118.5 5 116.2C3 118.8 -3 118.8 -5 116.2C-7.5 118.5 -13 118 -13 113.5Z" />
    <path className="tx-beak" d="M-13 112.5C-13 107 -7 103.5 0 103.5C7 103.5 13 107 13 112.5C12.5 116 7.5 116.5 5 114.2C3 116.8 -3 116.8 -5 114.2C-7.5 116.5 -12.5 116 -13 112.5Z" />
  </g>
)
