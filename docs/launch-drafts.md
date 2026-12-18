# Tuxie launch drafts

Drafted 2026-12-16 for `docs/launch-plan.md`. Nothing here has been sent or posted. Jakub reads, edits and sends; every send needs his OK.

- `{LINK}` is the public app link from Beacon "trustworthy domain". Nothing with a link goes out before that's decided; the first creator messages carry no link. Add `?src=<tag>` (lowercase a–z, 0–9, `-`, `_`; `worker/events.ts` drops anything else) so each visit is counted by channel.
- Facts used about Jakub: he passed C1 (Cambridge) at 17 and still misses subtle slips, and he's from Ostrava (ai-brain `knowledge/me.md`). Nothing else about him is claimed. `[DOPLŇ: …]` marks a line only he can write truthfully.

## 1. Short videos: 14 "spot the slip" clips

- Text on screen only, no voice. Each clip runs about 10 seconds: hook (2 s), sentence (4 s, "spot the slip"), reveal with the fix highlighted (2 s), rule plus Tuxie (2 s).
- Every sentence is from the checked bank (`src/items/bank/`), so it has passed `validate.ts` and a human read. The rule line is shortened from the bank's rule; clip 6 adds a pointer to clip 1.
- Post 1 a day. Clips 1 and 6 are a contrast pair: "the number of" (singular) vs "a number of" (plural).
- Caption on every clip: hook line + "Answer in the comments 👇" + "Free 90-second B2 First round: link in bio". Hashtags: `#b2first #fce #cambridgeexams #useofenglish #englishgrammar`.
- Link in bio: `{LINK}?src=tiktok` on TikTok, `{LINK}?src=instagram` on Instagram.
- These are text scripts only: Jakub decided on 2026-12-16 that no finished videos or assets get made while the app's design still changes.

| # | Hook (on screen) | Sentence shown | Reveal | Rule (bank) | Bank id |
|---|---|---|---|---|---|
| 1 | Spot it before the examiner does | The number of people at the gym are growing every year. | are → **is** | "The number of" is singular (it is about one number), so use "is". | sva-06 |
| 2 | One small word costs you a mark | I got a good news from the recruiter today. | a good news → **good news** | "News" is uncountable, so it never takes "a". | countable-16 |
| 3 | Would you spot this in the exam? | Our flight has landed two hours ago, but we're still waiting for our bags. | has landed → **landed** | "Two hours ago" is a finished time, so use the past simple. | past-vs-perfect-06 |
| 4 | The email ending that loses marks | I'm looking forward to see you on Friday! | see → **seeing** | In "look forward to", the "to" is a preposition, so use -ing. | verb-pattern-04 |
| 5 | Find the mistake in 4 seconds | Each of the rooms have its own bathroom. | have → **has** | "Each" is singular, even before "of the rooms". | sva-05 |
| 6 | Is this one wrong? Careful | A number of guests are arriving early, so we need more chairs. | **No slip.** | "A number of" means "several", so it's plural: are. (Clip 1: "the number of" is singular.) | sva-18 |
| 7 | Sounds fine, still loses a mark | Ravi suggested to take the earlier train to Leeds. | to take → **taking** | After "suggest", use the -ing form. | verb-pattern-10 |
| 8 | You've probably said this one | I live in Madrid since 2021, so I know the city well. | live → **have lived** | "Since 2021" links the past to now, so use the present perfect. | past-vs-perfect-05 |
| 9 | Police: one or many? | The police has asked everyone to leave the platform. | has → **have** | "The police" is a plural noun, so it takes "have". | sva-09 |
| 10 | Count the chairs | There are too little chairs in the meeting room. | little → **few** | "Chairs" is countable plural, so use "few", not "little". | countable-11 |
| 11 | Your boss can't make you do this one | My manager made me to redo the whole report. | to redo → **redo** | After "made me", use the bare infinitive. | verb-pattern-05 |
| 12 | The verb is lying to you | The cheese in these sandwiches taste strange to me. | taste → **tastes** | The subject is "the cheese" (singular), not "sandwiches". | sva-16 |
| 13 | Read the question twice | When have you started your new job? | have you started → **did you start** | "When" asks about a finished moment, so use the past simple. | past-vs-perfect-11 |
| 14 | Polite, and still wrong | Would you mind to close the window? It's freezing. | to close → **closing** | After "mind", use the -ing form. | verb-pattern-08 |

## 2. Creator messages (TikTok/Instagram DM, English)

- Rule: the first message is a question about their followers, never a pitch, a link or an ask to post (The Mom Test). If they reply, then offer Tuxie free, with their own link: `?src=cr-b2first`, `cr-steph`, `cr-robin`, `cr-max` (fixed ASCII tags; handles with dots would be mangled).
- The first line must be a real opinion of Jakub's about one of their videos. He watches 2–3 of their latest videos and writes it himself; we don't invent it.
- Whether these creators teach classes is not checked, so the drafts ask about their followers, not their students. Each has a different shape on purpose: creators who get many DMs spot a template.
- Send from his own account, one at a time, a different day each.
- Handles and follower counts: `docs/launch-channels.md` §2 (read 2026-12-16).

**@b2.first.c1.advan** (15.5K, key word transformation drills; closest format to Tuxie)

> [DOPLŇ: one line on a video of theirs you liked, and why]
> which transformation do people in your comments get wrong most, even after you've explained it?
> I got C1 at 17 and I still miss the subtle ones, so I'm making a practice game for B2 First and want it to drill the mistakes people really make

**@englishbysteph** (76.4K, Use of English and grammar playlists)

> hi Steph, [DOPLŇ: the video you liked and why]
> from what your followers ask you, which Use of English point do they find hardest? the one they argue with you about
> I'm putting together a B2 First grammar drill and I'd rather ask someone who explains this every day than guess

**@robinlingoelevator** (17.4K, Cambridge quiz questions)

> [DOPLŇ: the quiz video you liked and why]
> roughly how many people get your tricky questions right in the comments? I always wonder if the "easy" ones catch more people than the hard ones
> I'm working on a B2 First practice game and trying to work out which mistakes are worth drilling

**@learningenglishwithmax** (364K, FCE/CAE trainer)

> hey Max, [DOPLŇ: the video you liked and why]
> what do your students practise between lessons when they only have 5 minutes? I'm making a B2 First practice game and want it to fit how people actually revise

Send the first one by 2026-12-18 (the task's Done-test: first message within 48 h of the plan). It's a question with no link, so it doesn't need the domain or the redesign. @b2.first.c1.advan first: the closest format, and a smaller account is more likely to reply. Max last: at 364K he gets the most DMs.

## 3. Czech language schools (Czech, only with Jakub's go)

**Cold email is out:** Czech law 480/2004 §7(2) needs the recipient's prior consent for any commercial email, B2B included, and a website contact form probably counts too (ai-brain `knowledge/reference/outreach-law/cz-sk.md`).

**Calls are his call, because our two notes disagree:**
- `outreach-law/cz-sk.md`: the joint ÚOOÚ/ČTÚ/MPO guidance puts a live call to a number the school publishes on its own website outside §96 of 127/2005.
- `cold-outreach.md`: law blogs report ČTÚ calls that guidance non-binding and fined such calls twice; that note says "treat B2B cold calls in CZ as needing consent". We have not read the decisions themselves.
- Default until Jakub decides: no calls. If he says go: only numbers on the school's own website, skip any marked "only for clients", and skip a number that is clearly someone's personal mobile (GDPR).

Who: the schools in `docs/launch-channels.md` §3 that confirm FCE prep (rows 1–8 and 12). Their contact pages are in §3a; take the phone number from the school's own page. London Institute starts its winter FCE course on 11 Jan 2027, so calls on 4–8 Jan land before it; Bohemia Institut starts 8 Feb 2027.

Tags (fixed ASCII, because `worker/events.ts` strips everything outside a–z, 0–9, `-`, `_`): `cz-london-institute`, `cz-bohemia-institut`, `cz-akcent`, `cz-englishstay`, `cz-skolapark`, `cz-muni`, `cz-sjs-brno`, `cz-ilc-brno`, `cz-zcu`.

**Telefonát (asi 2 minuty)**

Dobrý den, tady Jakub Murcek z Ostravy. Volám kvůli vašim kurzům na FCE, máte, prosím, chvilku?

Zajímalo by mě, jak studenti trénují Use of English mezi lekcemi. Dáváte jim na to něco domů, nebo to cvičíte jen v hodinách?

(Poslouchat, nic nenabízet.)

Ptám se, protože dělám malou hru zdarma, kde se hledají gramatické chyby, které u FCE stojí body. Jedno kolo trvá asi minutu a půl. Můžu vám na ni poslat odkaz e-mailem?

(Jen když řeknou ano: zapsat jen e-mail, jméno školy a datum souhlasu, nic dalšího. Odhlášené adresy vést zvlášť a už nepsat.)

**E-mail po souhlasu**

Předmět: Odkaz na hru k FCE, jak jsme se domluvili

Dobrý den,

děkuji za dnešní telefonát. Tady je slíbený odkaz: {LINK}?src=cz-london-institute

Každé kolo má pět vět. Ve čtyřech je chyba, jedna je správně. Student najde chybu, vybere opravu a přečte si krátké pravidlo. Hra je zdarma a bez registrace.

Budu rád za Váš názor, hlavně jestli by se hodila Vašim studentům.

S pozdravem
Jakub Murcek
[DOPLŇ: kontaktní adresa, případně IČO]

Váš e-mail mám jen kvůli tomuto odkazu, jak jsme se dnes domluvili. Pokud už ode mě nechcete nic dostávat, stačí odpovědět „ne“.

(The tag in the link changes per school, see the list above. §7(4) of 480/2004 needs the sender's identity in the email: his address or IČO goes in the signature line, which he fills himself.)

## 4. Not drafted yet, and why

- **Communities:** the FCE crowd is in private Facebook groups where posting needs admin approval, and Reddit is weak (`docs/launch-channels.md` §1a–1c). Next: a Mom Test message to group admins, then a finding-first post from real answer data once there is traffic.
- **Search pages:** after the first weeks of answer data.
