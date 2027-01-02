import { localDay, type Progress } from './progress'

/**
 * One secret exam tip a day: it opens on the player's next day, as a reason to come back. Every tip is a fact
 * from Cambridge's own guides (page in `source`), never a guess at what "most people" get wrong.
 */
export interface Secret {
  /** Shown while it is locked: what it is about, not the tip itself. */
  teaser: string
  title: string
  text: string
  source: string
  url: string
}

const HANDBOOK = 'https://www.cambridgeenglish.org/images/167791-b2-first-handbook.pdf'
const book = (page: number) => ({ source: `Cambridge's B2 First handbook, page ${page}`, url: HANDBOOK })

export const SECRETS: Secret[] = [
  { teaser: 'the five-word trap in Part 4', title: 'Six words score nothing', text: "In Part 4, an answer with more than five words gets 0 marks, even if the English is perfect. Count first. “Didn't” counts as two words.", ...book(13) },
  { teaser: 'how a second answer can cost you the mark', title: 'Give one answer, never two', text: 'If you write two answers in Parts 2 and 4 and one of them is wrong, you get no mark. Choose one.', ...book(8) },
  { teaser: 'how to get marks for half an answer', title: 'Half an answer still pays', text: 'Each Part 4 answer has two halves, worth one mark each. If you only know one half, write it.', ...book(13) },
  { teaser: 'what a wrong guess really costs', title: 'A wrong guess costs nothing', text: 'A wrong answer and an empty one both score 0. So never leave a gap in Reading and Use of English.', source: "Cambridge's B2 First guide for candidates", url: 'https://www.cambridgeenglish.org/Images/610341-b2-first-information-for-candidates.pdf' },
  { teaser: 'the idea your essay must not forget', title: 'The essay needs your own idea', text: 'The Part 1 essay gives you two points, and you add a third one yourself. Leave one of the three out and you lose marks.', ...book(29) },
  { teaser: 'the short form Part 2 accepts', title: 'Part 2 wants full words', text: "Don't write short forms like “isn't” or “he's” in a Part 2 gap. The only one allowed is “can't”.", ...book(11) },
  { teaser: 'where to look before you fill a gap', title: 'Read past the gap', text: 'In Parts 1 and 2, read the words after the gap too. They can decide which answer fits.', ...book(10) },
  { teaser: 'the matching-word trap in Part 5', title: 'Same word, wrong answer', text: 'In Part 5, an answer can repeat a word from the text and still be wrong. Check that it means the same.', ...book(14) },
  { teaser: 'why you should risk a harder sentence', title: 'Risk the harder sentence', text: 'In Writing you get credit for trying complex language, even with mistakes, as long as the reader still understands you.', ...book(27) },
  { teaser: 'colour or color?', title: 'Colour or color: pick one', text: 'British and American spelling are both fine in Writing. Just stay with one of them.', ...book(31) },
]

const daysBefore = (p: Progress, day: string) => p.days.filter((d) => d < day).length

/** The tip that opened today: the first one on the player's second day. Null on day one and after the last tip. */
export const secretToday = (p: Progress, today = new Date()): Secret | null => SECRETS[daysBefore(p, localDay(today)) - 1] ?? null

/** The tip that opens tomorrow for a player who has practised today. */
export const secretTomorrow = (p: Progress, today = new Date()): Secret | null => secretToday(p, tomorrow(today))

export function tomorrow(today = new Date()): Date {
  const d = new Date(today)
  d.setDate(d.getDate() + 1)
  return d
}
