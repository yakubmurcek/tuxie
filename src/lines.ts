/**
 * What Tuxie says, as a calm, slightly cheeky exam coach. Several lines per moment, picked so the
 * same sentence always gets the same line (a reload doesn't change it) but he never says the same
 * line twice in a row.
 */
export type Moment =
  | 'first'
  | 'again'
  | 'againRule'
  | 'meaning'
  | 'meaningFirst'
  | 'meantRight'
  | 'meantWrong'
  | 'spot'
  | 'spotStreak'
  | 'found'
  | 'missed'
  | 'right'
  | 'wrong'
  | 'cleanRight'
  | 'cleanWrong'
  | 'sumPerfect'
  | 'sumGood'
  | 'sumOk'
  | 'sumLow'

export const LINES: Record<Moment, string[]> = {
  first: ['Tap the wrong word, or “Looks good”.'],
  again: ['This one caught you before. Got it now?', 'We meet again. Look closely.'],
  againRule: ['Same rule as before, new sentence.', 'You missed this rule once. Try it here.'],
  meaningFirst: ['Both are correct. Which one do you send?'],
  meaning: ['Both are correct. Which one do you mean?', 'Same words, almost. Which one says it?', 'Careful: they mean different things.'],
  meantRight: ['Message received.', 'You said exactly that.', 'Clear as ice.'],
  meantWrong: ['Good English. Wrong message.', "Oops. That's not what you meant.", 'Look what they understood.'],
  spot: [
    'Read it like an examiner.',
    'One word here could cost a mark.',
    'Slip, or all fine? You decide.',
    'Slow eyes, quick finger.',
    'Trust your ear. Does it sound right?',
    'Every slip you catch here counts.',
  ],
  spotStreak: ["You're on a roll. Stay sharp.", 'Nice run. Examiner hat on.', 'Hot streak. This one is sneakier.'],
  found: ['Got it. Now pick the fix.', 'Sharp eyes. Which word goes there?', "That's the one. Fix it."],
  missed: ["It's hiding here. Pick the fix.", 'Sneaky one. Fix this word.', 'Not that word. This one.'],
  right: ['Yes! Exactly right.', 'Clean fix. Mark saved.', "That's a mark saved.", 'Nailed it.', 'Textbook answer.'],
  wrong: ['Ouch. Happens to everyone.', 'Not quite. Remember this one.', 'Easy to miss. Here’s the trick.', 'Nearly. Look below.'],
  cleanRight: ['Right, nothing to fix.', 'Correct. Not every line is a trap.', 'Spot on. That one was clean.'],
  cleanWrong: ['Trick question: it was fine.', 'That word was correct.', "Don't over-correct on the day."],
  sumPerfect: ['Five out of five!', 'Perfect round. Examiner-proof.'],
  sumGood: ['Strong round.', 'Really solid. One blind spot left.'],
  sumOk: ['Good practice.', 'Halfway there. Keep at it.'],
  sumLow: ["Tough round. That's how it sticks.", 'Every slip seen is one less on the day.'],
}

const last = new Map<string, number>()
const lastSeed = new Map<string, string>()

function hash(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}

/**
 * One of `options` for the moment `key`: stable for the same seed (a re-render or reload says the
 * same thing), never the option said last time for that key.
 */
export function pick(key: string, options: string[], seed: string): string {
  const prev = last.get(key)
  if (lastSeed.get(key) === seed && prev !== undefined) return options[prev]
  let i = hash(`${key}:${seed}`) % options.length
  if (prev === i && options.length > 1) i = (i + 1) % options.length
  last.set(key, i)
  lastSeed.set(key, seed)
  return options[i]
}

export const lineFor = (moment: Moment, seed: string) => pick(moment, LINES[moment], seed)

/** Summary line by score. */
export function summaryMoment(score: number, total: number): Moment {
  if (score === total) return 'sumPerfect'
  if (score >= total - 1) return 'sumGood'
  if (score >= total / 2) return 'sumOk'
  return 'sumLow'
}

