import { expect, it } from 'vitest'
import { sceneOfLife } from './scenes'

it('sorts contexts into scenes of life', () => {
  expect(sceneOfLife('Slack message')).toBe('work')
  expect(sceneOfLife('Text to a flatmate')).toBe('home')
  expect(sceneOfLife('Airport chat')).toBe('out')
  expect(sceneOfLife('Chat with a gym friend')).toBe('friends')
  expect(sceneOfLife('Email to a gym')).toBe('out')
  expect(sceneOfLife('Message to the class chat')).toBe('school')
  expect(sceneOfLife('Talking to your teacher')).toBe('school')
  expect(sceneOfLife('Message about a school trip')).toBe('school')
})
