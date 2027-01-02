import { localDay, type Progress } from './progress'

/** One example line of a tip, with a short verdict next to it. */
export interface TipRow {
  /** What stands between *stars* is the part to look at. */
  text: string
  verdict: string
  tone: 'good' | 'bad' | 'plain'
  /** Draw each word as a block, and every word past this many (as the exam counts) in red. */
  limit?: number
}

/**
 * One secret exam tip a day: it opens on the player's next day, as a reason to come back. Every tip is a fact
 * from Cambridge's own guides (page in `source`), never a guess at what "most people" get wrong. It is shown, not
 * explained: a title and two or three example lines; the examples are ours.
 */
export interface Secret {
  /** Shown while it is locked: what it is about, not the tip itself. */
  teaser: string
  title: string
  rows: TipRow[]
  /** Only for what the lines can't show. */
  note?: string
  source: string
  url: string
}

const HANDBOOK = 'https://www.cambridgeenglish.org/images/167791-b2-first-handbook.pdf'
const book = (page: number) => ({ source: `Cambridge handbook, page ${page}`, url: HANDBOOK })

const good = (text: string, verdict: string): TipRow => ({ text, verdict, tone: 'good' })
const bad = (text: string, verdict: string): TipRow => ({ text, verdict, tone: 'bad' })
const plain = (text: string, verdict: string): TipRow => ({ text, verdict, tone: 'plain' })

export const SECRETS: Secret[] = [
  {
    teaser: 'the five-word trap in Part 4',
    title: 'Six words score nothing',
    rows: [{ ...good("haven't seen her since", '5 words'), limit: 5 }, { ...bad("haven't seen her since June", '0 marks'), limit: 5 }],
    note: '“Haven’t” counts as two words.',
    ...book(13),
  },
  {
    teaser: 'how a second answer can cost you the mark',
    title: 'Give one answer, never two',
    rows: [good('keen on', 'mark'), bad('keen on / keen of', 'no mark')],
    ...book(8),
  },
  {
    teaser: 'how to get marks for half an answer',
    title: 'Half an answer still pays',
    rows: [good("haven't seen …", '+1 mark'), plain('… no idea', '0')],
    note: 'Part 4 marks each half on its own.',
    ...book(13),
  },
  {
    teaser: 'what a wrong guess really costs',
    title: 'A wrong guess costs nothing',
    rows: [plain('Empty gap', '0'), plain('Wrong guess', '0'), good('Lucky guess', 'marks!')],
    source: 'Cambridge guide for candidates',
    url: 'https://www.cambridgeenglish.org/Images/610341-b2-first-information-for-candidates.pdf',
  },
  {
    teaser: 'the idea your essay must not forget',
    title: 'The essay needs your own idea',
    rows: [plain('First idea', 'given'), plain('Second idea', 'given'), good('Third idea', 'yours')],
    note: 'Skip one and you lose marks.',
    ...book(29),
  },
  {
    teaser: 'the short form Part 2 accepts',
    title: 'Part 2 wants full words',
    rows: [bad("isn't", 'no mark'), bad("I'd", 'no mark'), good("can't", 'the only one')],
    ...book(11),
  },
  {
    teaser: 'where to look before you fill a gap',
    title: 'Read past the gap',
    rows: [good('looking ___ *my keys*', 'for'), good('looking ___ *to it*', 'forward')],
    ...book(11),
  },
  {
    teaser: 'the matching-word trap in Part 5',
    title: 'Same word, wrong answer',
    rows: [plain("She can't stand *coffee*.", 'text'), bad('She has *coffee* standing up.', 'same word'), good('She hates it.', 'same meaning')],
    ...book(14),
  },
  {
    teaser: 'why you should risk a harder sentence',
    title: 'Risk the harder sentence',
    rows: [plain('It rained. We left.', 'safe'), good("If it hadn't rained, we'd have stayed.", 'credit')],
    note: 'Even with a mistake, if it still makes sense.',
    ...book(27),
  },
  {
    teaser: 'colour or color?',
    title: 'Colour or color: pick one',
    rows: [good('colour, centre', 'British'), good('color, center', 'American'), bad('colour, center', 'mixed')],
    ...book(31),
  },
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
