/**
 * Design experiments, switched live with `?look=a|b|c` (no query = the classic look).
 *  a  Desk: the sentence is a real object on a stack, Tuxie peeks over its edge.
 *  b  Arcade: big word tiles, a combo meter, Tuxie on the ice under your thumb.
 *  c  Stage: Tuxie big and centre, a poster-sized speech bubble, asymmetric layout.
 * The look only changes how a round is drawn; the game logic is shared.
 */
export type Look = 'a' | 'b' | 'c'

export function lookFrom(search: string): Look | null {
  const v = new URLSearchParams(search).get('look')
  return v === 'a' || v === 'b' || v === 'c' ? v : null
}

export const LOOK: Look | null = typeof location === 'undefined' ? null : lookFrom(location.search)

if (LOOK && typeof document !== 'undefined') document.documentElement.dataset.look = LOOK

export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
