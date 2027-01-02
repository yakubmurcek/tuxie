/** The scenes of life sentences come from. Rounds mix them, so no round is all office (src/progress.ts). */
export const SCENES = ['friends', 'school', 'home', 'out', 'work'] as const
export type Scene = (typeof SCENES)[number]

/** Which scene of life an item's context belongs to. */
export function sceneOfLife(context: string): Scene {
  const c = context.toLowerCase()
  if (/school|class|teacher/.test(c)) return 'school'
  if (/airport|travel|trip|hotel|shop|gym\b|members/.test(c) && !/buddy|friend/.test(c)) return 'out'
  if (/colleague|coworker|slack|team|client|customer|interview/.test(c)) return 'work'
  if (/flatmate|landlord|neighbour/.test(c)) return 'home'
  return 'friends'
}
