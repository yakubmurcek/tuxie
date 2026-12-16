# Tuxie launch drafts

Drafted 2026-12-16 for `docs/launch-plan.md`. Nothing here has been sent or posted. Jakub reads, edits and sends; every send needs his OK.

- `{LINK}` is the public app link. Use the domain from Beacon "trustworthy domain"; until that's decided, use https://tuxie.jakubmurcek-com.workers.dev. Add `?src=<tag>` (lowercase a–z, 0–9, `-`, `_`; `worker/events.ts` drops anything else) so each visit is counted by channel.
- Facts used about Jakub: he passed C1 (Cambridge) at 17 and still misses subtle slips. Nothing else about him is claimed. `[DOPLŇ: …]` marks a line only he can write truthfully.

## 1. Short videos: 14 "spot the slip" clips

- Text on screen only, no voice. Each clip runs about 10 seconds: hook (2 s), sentence (4 s, "spot the slip"), reveal with the fix highlighted (2 s), rule plus Tuxie (2 s).
- Every sentence is from the checked bank (`src/items/bank/`), so it has passed `validate.ts` and a human read. The rule line is the bank's own rule.
- Post 1 a day. Clips 1 and 6 are a pair: the same grammar point, wrong and then right.
- Caption on every clip: hook line + "Answer in the comments 👇" + "Free 90-second B2 First round: link in bio". Hashtags: `#b2first #fce #cambridgeexams #useofenglish #englishgrammar`.
- Link in bio: `{LINK}?src=tiktok` on TikTok, `{LINK}?src=instagram` on Instagram.
- These are scripts only: Jakub said "don't build anything yet" (2026-12-16), so no video files are rendered.

| # | Hook (on screen) | Sentence shown | Reveal | Rule (bank) | Bank id |
|---|---|---|---|---|---|
| 1 | Most B2 students miss this one | The number of people at the gym are growing every year. | are → **is** | "The number of" is singular (it is about one number), so use "is". | sva-06 |
| 2 | One small word costs you a mark | I got a good news from the recruiter today. | a good news → **good news** | "News" is uncountable, so it never takes "a". | countable-16 |
| 3 | Would you spot this in the exam? | Our flight has landed two hours ago, but we're still waiting for our bags. | has landed → **landed** | "Two hours ago" is a finished time, so use the past simple. | past-vs-perfect-06 |
| 4 | Every email ending has this slip | I'm looking forward to see you on Friday! | see → **seeing** | In "look forward to", the "to" is a preposition, so use -ing. | verb-pattern-04 |
| 5 | Find the slip in 4 seconds | Each of the rooms have its own bathroom. | have → **has** | "Each" is singular, even before "of the rooms". | sva-05 |
| 6 | Remember clip 1? Is this one wrong? | A number of guests are arriving early, so we need more chairs. | **No slip.** | "A number of" means "several", so it's plural: are. (Clip 1: "the number of" is singular.) | sva-18 |
| 7 | Sounds fine, still loses a mark | Ravi suggested to take the earlier train to Leeds. | to take → **taking** | After "suggest", use the -ing form. | verb-pattern-10 |
| 8 | You've probably said this one | I live in Madrid since 2021, so I know the city well. | live → **have lived** | "Since 2021" links the past to now, so use the present perfect. | past-vs-perfect-05 |
| 9 | Police: one or many? | The police has asked everyone to leave the platform. | has → **have** | "The police" is a plural noun, so it takes "have". | sva-09 |
| 10 | Count the chairs | There are too little chairs in the meeting room. | little → **few** | "Chairs" is countable plural, so use "few", not "little". | countable-11 |
| 11 | Your boss can't make you do this one | My manager made me to redo the whole report. | to redo → **redo** | After "made me", use the bare infinitive. | verb-pattern-05 |
| 12 | The verb is lying to you | The cheese in these sandwiches taste strange to me. | taste → **tastes** | The subject is "the cheese" (singular), not "sandwiches". | sva-16 |
| 13 | A question B2 students get wrong | When have you started your new job? | have you started → **did you start** | "When" asks about a finished moment, so use the past simple. | past-vs-perfect-11 |
| 14 | Polite, and still wrong | Would you mind to close the window? It's freezing. | to close → **closing** | After "mind", use the -ing form. | verb-pattern-08 |

## 2. Creator messages (TikTok/Instagram DM, English)

- Rule: the first message is a question about their students, never a pitch or an ask to post (The Mom Test). If they reply, then offer Tuxie free, with their own `?src=<handle>` link.
- The first line must be a real opinion of Jakub's about one of their videos. He watches 2–3 of their latest videos and writes it himself; we don't invent it.
- Send from his own account, one at a time, a different day each.
- Handles and follower counts: `docs/launch-channels.md` §2 (read 2026-12-16).

**@b2.first.c1.advan** (15.5K, key word transformation drills; closest format to Tuxie)

> [DOPLŇ: one line on a video of theirs you liked, and why]
> quick question since you make these every week: which slip do your students keep making even after they know the rule?
> I got C1 at 17 and I still miss the subtle ones, so I'm making a small practice game for B2 First and trying to pick the right slips

**@englishbysteph** (76.4K, Use of English and grammar playlists)

> hi Steph, [DOPLŇ: the video you liked and why]
> what's the grammar point your FCE students lose the most marks on in Use of English? the one they argue with you about
> asking because I'm building a tiny B2 First drill and I'd rather ask a teacher than guess

**@robinlingoelevator** (17.4K, Cambridge quiz questions)

> [DOPLŇ: the quiz video you liked and why]
> do your followers get those right more often in the comments or in the actual exam? curious how big the gap is
> I'm working on a short B2 First practice game, so I'm trying to understand where people slip

**@learningenglishwithmax** (364K, FCE/CAE trainer)

> hey Max, [DOPLŇ: the video you liked and why]
> with 800+ students behind you: what do they practise between lessons when they only have 5 minutes? I'm making a free 90-second B2 First game and want it to fit how people actually revise

Send the first one by 2026-12-18 (Done-test: first message within 48 h of the plan). @b2.first.c1.advan first: the closest format, and a smaller account is more likely to reply.

## 3. Czech language schools (Czech, phone first)

Why phone and not email: Czech law 480/2004 §7(2) needs the recipient's prior consent for any commercial email, B2B included, and a website contact form probably counts too (ai-brain `knowledge/reference/outreach-law/cz-sk.md`). A live call to a number the school publishes on its own website is outside §96 of 127/2005 per the joint ÚOOÚ/ČTÚ/MPO guidance. ČTÚ says that guidance is not binding and has fined such calls twice, so the risk is small but real. Jakub decides whether to call.

Who: the schools in `docs/launch-channels.md` §3 that confirm FCE prep (rows 1–8 and 12). London Institute starts its winter FCE course on 11 Jan 2027, Bohemia Institut on 8 Feb 2027, so calls fit the first two weeks of January. Find the phone number on each school's own website first.

**Telefonát (asi 2 minuty)**

Dobrý den, tady Jakub Murcek z Ostravy. Volám kvůli vašim kurzům na FCE, máte prosím minutku?

Zajímalo by mě, jak studenti trénují Use of English mezi lekcemi. Dáváte jim něco na doma, nebo to nechávají až na hodinu?

(Poslouchat, nic nenabízet. Zapsat si, co řeknou.)

Ptám se, protože dělám malou hru zdarma na gramatické chyby, které v B2 First stojí body. Jedno kolo trvá asi minutu a půl. Můžu Vám na ni poslat odkaz e-mailem?

(Jen když řeknou ano: zapsat jméno, e-mail a datum souhlasu.)

**E-mail po souhlasu**

Předmět: Odkaz na hru k FCE, jak jsme se domluvili

Dobrý den,

děkuji za dnešní telefonát. Tady je slíbený odkaz: {LINK}?src=cz-<škola>

Je to pět vět, ve čtyřech je chyba, jedna je správně. Student najde chybu, vybere opravu a přečte si krátké pravidlo. Je to zdarma a nemusí se registrovat.

Budu rád za jakoukoli zpětnou vazbu, hlavně jestli by se to hodilo Vašim studentům.

Jakub Murcek

Pokud už ode mě nechcete dostávat e-maily, stačí odpovědět „ne“.

## 4. Not drafted yet, and why

- **Communities (Reddit, Facebook, Czech forums):** the post leads with a finding from real answer data ("which B2 First slips people miss most"), and there's no traffic yet. Reddit rules and account karma weren't readable from here (`docs/launch-channels.md` §1).
- **Search pages:** after the first weeks of answer data.
- **Czech teacher groups:** which groups exist hasn't been checked yet.
