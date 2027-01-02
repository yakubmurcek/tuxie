import { expect, it } from 'vitest'
import { forgetRecording } from './posthog'

it('deletes the old recording answer and PostHog ID, and nothing of the player', () => {
  const store = Object.defineProperty({ 'tuxie.consent': 'yes', ph_abc_posthog: '{}', __ph_opt_in_out_abc: '1', 'tuxie.progress.v1': '{}', 'tuxie.team': '1' } as Record<string, unknown>, 'removeItem', {
    value(k: string) {
      delete (this as Record<string, unknown>)[k]
    },
  })
  forgetRecording([store as unknown as Storage])
  expect(Object.keys(store)).toEqual(['tuxie.progress.v1', 'tuxie.team'])
})
