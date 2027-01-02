# Tuxie: brief for the sentence-writing agent

Paste this whole file to the agent. It has everything it needs; it does not need the code repository. Background on the exam: `b2-first-notes.md` (paste it too if the agent wants more).

## What Tuxie is

A phone web app for people **preparing for the Cambridge B2 First exam** (B1–B2 level). The promise: fix the grammar slips that cost marks, so passing feels less stressful. A round has 5 short everyday sentences. Four contain **exactly one mistake**; one is already correct. The learner taps the mistake (or "Looks good"), picks the fix from 3 options, then reads a one-line rule and a two-line example. Sentences are shown where they'd really appear (a chat bubble, a work chat, an email, an interview answer), so every sentence needs a realistic context.

Your job: write the practice items as JSON, check them, and review them as a strict English teacher. The app never calls an AI while someone plays, so **every item you write ships exactly as written**. One wrong "correct answer" destroys trust, so quality beats quantity.

## What to deliver

One JSON file per grammar pattern, named `<pattern-id>.json`, each a JSON array of **20 items: 16 `error` + 4 `clean`**, ids `<pattern-id>-01` … `<pattern-id>-20`. Plus one line per file saying how many items you changed in your own review pass.

### Patterns

Already in the app (80 items exist; you may rewrite or extend these, ids continue at -21):
`sva` (he/she/it + verb, there is/are, everyone + singular), `past-vs-perfect` (past simple vs present perfect), `verb-pattern` (-ing vs to vs bare infinitive), `countable` (much/many, advice/information/news).

Write these next, in this order. The list comes from the official B2 First handbook and sample papers (Use of English Parts 1-4 and examiner comments on Writing); it is a judgement, not measured frequency:
1. `preposition`: dependent prepositions with one clear answer (depend on, different from, interested in, good at, look forward to, sold out of, on Monday / in July / at 5 pm, discuss + no preposition).
2. `passive`: be + past participle, including reporting passives ("is said to be", "was built in 1920", "has been cancelled").
3. `conditional`: first/second/third conditionals and wish/regret ("If I had known, I would have…", "I wish I could…").
4. `comparative`: bigger/more expensive (never "more bigger"), than, not as … as, the + superlative, rather than.
5. `relative`: who/which/that/whose/where, no extra pronoun ("the book which I bought it").
6. `article`: a/an/the/none where natives agree, plus determiners (one of the + plural, these + plural, much/many).
7. `phrasal-verb`: wrong particle in common B2 phrasal verbs (call off, put off, look after, run out of, take up).
8. `question-order`: do/does/did in questions; indirect questions keep statement order.

### Item format

```ts
type Item = ErrorItem | CleanItem

interface ErrorItem {
  kind: 'error'
  id: string            // "<pattern>-01"
  pattern: string       // the pattern id
  point: string         // the one rule it tests, an id from src/items/points.ts (a missed rule returns in another sentence with the same point)
  b2?: true             // only if the form is mastered at B2, with evidence in b2-items-review.md
  context: string       // where you'd see it, from the context list below
  wrong: string         // the sentence with exactly ONE mistake
  correct: string       // the same sentence fixed
  error: string         // the exact wrong words inside `wrong` (whole words, 1–3 words, occurs once)
  fix: string           // what replaces `error`
  also?: string[]       // other single words a player could change instead and also get it right ("that documents" → that document: ["documents"]); tapping one counts as finding the mistake
  distractors: [string, string] // two plausible WRONG replacements for `error`
  why: [string, string]  // why each distractor is wrong in THIS sentence, same order, max 110 chars, true about English in general
  rule: string          // one plain sentence, max 160 chars, naming the trigger in THIS sentence
  example: { wrong: string; right: string } // a different short pair, same rule
}

interface CleanItem {
  kind: 'clean'
  id: string
  pattern: string
  point: string
  context: string
  sentence: string      // fully correct, contains the pattern a learner might wrongly "fix"
  rule: string          // why it is already right, one sentence
}
```

A third kind, `meaning` (`bank/meaning.json`), offers two correct sentences that mean different things. The player reads the situation, sends one, and the other person replies to what it really said:

```ts
interface MeaningItem {
  kind: 'meaning'; id: string; pattern: string; point: string; context: string
  setup: string         // what is going on, max 120 chars; must rule out `other` and never quote either sentence
  right: { text: string; reply: string; means: string }  // text max 60 chars
  other: { text: string; reply: string; means: string }  // correct English too; its reply shows the misunderstanding
  rule: string
}
```

Two real items:

```json
[
  {
    "kind": "error", "id": "sva-01", "pattern": "sva", "context": "Text to a flatmate",
    "wrong": "Sam never remember to lock the door when he leaves.",
    "correct": "Sam never remembers to lock the door when he leaves.",
    "error": "remember", "fix": "remembers", "distractors": ["remembering", "to remember"], "point": "sva-s",
    "why": ["An -ing form can't be the main verb on its own.", "After 'Sam' you need a verb with -s, not 'to' + verb."],
    "rule": "'Sam' is one person (he), so the present simple verb takes -s: remembers.",
    "example": { "wrong": "My brother always forget his keys.", "right": "My brother always forgets his keys." }
  },
  {
    "kind": "clean", "id": "sva-17", "pattern": "sva", "point": "sva-plural", "context": "Message to a neighbour",
    "sentence": "The police are investigating the break-in at our building.",
    "rule": "'Police' is a plural noun, so 'are' is correct."
  }
]
```

### Contexts (use these wordings: the app draws each one differently, and each round mixes them)

- Friends: `Text to a friend`, `Chat with a friend`, `Message to a gym buddy`, `Message to a group chat`
- Work: `Slack message`, `Message to a colleague`, `Email to a colleague`, `Email to a client`, `Email to a team`, `Job interview`
- School: `Message to a classmate`, `Chat with a classmate`, `Message to the class chat`, `Email to a teacher`, `Talking to your teacher`, `Message about a school trip`
- Home: `Text to a flatmate`, `Email to a landlord`, `Message to a neighbour`
- Out and about: `Airport chat`, `Hotel booking email`, `Email to a shop`, `Message about a trip`, `Email to a gym`

Spread each file across all five groups, at least 3 items per group, and at least one clean item in two different groups.

## Rules for a good item

- Real-world texts like the exam uses (messages, emails, reviews, articles, adverts), 6–16 words, natural spoken or written English. Vary names (international), topics and sentence shapes; no two sentences alike.
- **Exactly one mistake.** Everything else must be perfectly natural. No second arguable issue (article, comma, style) anywhere.
- **Only one sensible fix.** If a learner could fix it another way (change a different word, or a valid alternative tense), rewrite the sentence until only one fix works. Avoid cases where natives accept both versions.
- `error` is the smallest span of whole words containing the mistake, never with trailing punctuation. For a missing word, include the neighbour: wrong "She is nurse." → error "is nurse", fix "is a nurse". For word order, cover the swapped words: "where is the station?" → error "is the station", fix "the station is" (the "?" stays outside).
- `wrong` with `error` replaced by `fix` must give **exactly** `correct`.
- Both distractors must leave the sentence **wrong** when substituted. Never repeat the error itself. Make them tempting for a B1 learner, not silly.
- `rule` names the trigger in this sentence ("'Yesterday' is a finished time, so use the past simple: went."). No jargon walls.
- `example` is a different, short pair showing the same rule.
- Clean items contain the trap a learner might wrongly "fix" ("The news is good today.").
- Write original sentences. Don't copy from learner corpora or textbooks.

## Check every file before handing it over

Run this (Python 3, no installs). It must print `OK` for each file. If you can't run code, apply the same checks by hand.

```python
import json, re, sys

def words_span(sentence, phrase):
    i = sentence.find(phrase)
    if i < 0: return False
    before = sentence[i - 1] if i > 0 else None
    after = sentence[i + len(phrase)] if i + len(phrase) < len(sentence) else None
    return (before is None or re.match(r'[\s"(]', before)) and (after is None or re.match(r'[\s.,!?;:"\')]', after))

def norm(s): return re.sub(r'\s+', ' ', s.strip())

def problems(it):
    p = []
    for k in ('id', 'pattern', 'context', 'rule'):
        if not str(it.get(k, '')).strip(): p.append(f'missing {k}')
    if len(it.get('rule', '')) > 180: p.append('rule too long')
    if it.get('kind') == 'clean':
        if not it.get('sentence', '').strip(): p.append('missing sentence')
        return p
    w, c, e, f, d = it['wrong'], it['correct'], it['error'], it['fix'], it.get('distractors', [])
    if w.count(e) != 1: p.append('error must occur exactly once in wrong')
    if not words_span(w, e): p.append('error is not whole words')
    if norm(w.replace(e, f, 1)) != norm(c): p.append(f'fix gives "{norm(w.replace(e, f, 1))}", not correct')
    if norm(w) == norm(c): p.append('wrong equals correct')
    opts = [o.lower().strip() for o in [f, *d]]
    if len(d) != 2: p.append('need exactly 2 distractors')
    if len(set(opts)) != 3: p.append('options not distinct')
    if e.lower().strip() in opts: p.append('a distractor repeats the error')
    ex = it.get('example') or {}
    if not ex.get('wrong') or not ex.get('right'): p.append('missing example')
    elif norm(ex['right']) == norm(c): p.append('example repeats the item')
    return p

for path in sys.argv[1:]:
    items, seen, bad = json.load(open(path)), set(), 0
    for it in items:
        for msg in problems(it): print(f"{path} {it.get('id')}: {msg}"); bad += 1
        s = (it.get('correct') or it.get('sentence') or '').lower()
        if s in seen: print(f"{path} {it.get('id')}: duplicate sentence"); bad += 1
        seen.add(s)
    kinds = [i['kind'] for i in items]
    if kinds.count('error') != 16 or kinds.count('clean') != 4: print(f'{path}: need 16 error + 4 clean'); bad += 1
    print(f'{path}: OK' if not bad else f'{path}: {bad} problems')
```

The checker can't tell whether the English is natural or whether a distractor is secretly valid. So after it passes, **re-read every item as a strict examiner**: substitute each distractor and ask "is this sentence now acceptable?" If yes, replace that distractor. In the first batch, a review like this caught 5 of 80 items with a valid distractor or a wrong "correct" sentence.

## Hand back

The JSON files, plus for any new pattern: its id and display name. They go straight into the app, which runs the same checks again.
