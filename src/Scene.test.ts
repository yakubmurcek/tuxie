import { describe, expect, it } from 'vitest'
import { sceneOf } from './Scene'

describe('sceneOf', () => {
  it('draws texts as a chat with the recipient', () => expect(sceneOf('Text to a flatmate')).toEqual({ kind: 'chat', who: 'Flatmate' }))
  it('draws Slack as the work chat', () => expect(sceneOf('Slack message').kind).toBe('slack'))
  it('draws emails with a To line', () => expect(sceneOf('Email to a landlord')).toEqual({ kind: 'email', who: 'Landlord' }))
  it('names an email with no recipient from its context', () => expect(sceneOf('Hotel booking email').who).toBe('Hotel booking'))
  it('draws interviews as spoken', () => expect(sceneOf('Job interview').kind).toBe('spoken'))
})
