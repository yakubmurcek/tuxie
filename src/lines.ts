/**
 * What Tuxie says, as a calm, slightly cheeky exam coach. Several lines per moment, picked so the
 * same sentence always gets the same line (a reload doesn't change it) but he never says the same
 * line twice in a row.
 */
export type Moment =
  | 'first'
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
  first: [
    'B2 First coming up? Find the slip an examiner would mark.',
    "I'm Tuxie, your exam coach. Find the slip an examiner would mark.",
  ],
  spot: [
    'Read it like an examiner. Tap the slip.',
    "One of these words would cost you a mark. Or it's fine. You decide.",
    'Something sneaky in here? Tap it, or say it looks good.',
    'Slow eyes, quick finger. Where is it?',
    "Every slip you catch here is one an examiner won't.",
    "Trust your ear. What sounds off?",
  ],
  spotStreak: [
    "You're on a roll. Don't let this one fool you.",
    'Nice run. Keep the examiner hat on.',
    'Hot streak. This one is a little sneakier.',
  ],
  found: ['Got it. Now pick the fix.', 'Sharp eyes. Which word goes there?', "That's the one. Now fix it.", 'Spotted. Swap it for the right word.'],
  missed: [
    "Close, but it's hiding here. Pick the fix.",
    'Sneaky one. The slip is here. Fix it.',
    "Not that word. It's this one. Which fix?",
  ],
  right: ['Yes! Exactly right.', 'Clean fix. Examiner happy.', "That's a mark saved.", 'Lovely. Text-book.', 'Nailed it.'],
  wrong: [
    "Ouch. Happens to everyone. Here's the trick:",
    'Not quite. Remember this one:',
    "Easy to miss. Here's the rule:",
    'Hmm, nearly. Look:',
  ],
  cleanRight: ['Right, nothing to fix. Good nerves.', 'Correct, it was fine. Not every sentence is a trap.', 'Spot on. That one was clean.'],
  cleanWrong: [
    'Trick question: this one was already fine.',
    'Careful, that word was correct. The sentence was fine.',
    "Gotcha. Nothing wrong here. Don't over-correct on the day.",
  ],
  sumPerfect: ['Five out of five. The examiner has nothing on you.', 'Perfect round. I might need a harder job.'],
  sumGood: ['Strong round. One more and those slips are history.', 'Really solid. Let’s go after the last blind spot.'],
  sumOk: ['Good practice. The red ones are where your marks are hiding.', 'Halfway there. Each round makes these stick.'],
  sumLow: ["Tough round, and that's fine. This is where the learning happens.", 'Every slip you see here is one you won’t make on the day.'],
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

/** The classic look's summary title. */
export function cheerFor(score: number, total: number) {
  if (score === total) return 'Perfect round!'
  if (score >= total - 1) return 'Great round!'
  if (score >= total / 2) return 'Nice work!'
  return 'Good practice!'
}
