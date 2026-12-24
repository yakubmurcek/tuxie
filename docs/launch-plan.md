# Tuxie launch plan

Drafted 2026-12-16. Drafts: `docs/launch-drafts.md`. Evidence: `docs/launch-channels.md` (sources), ai-brain `knowledge/reference/launching.md` (Jakub's past launches), marketing playbook. Task: Beacon "Tuxie: launch plan with channels and only Jakub's steps".

## What we know
- Jakub has no audience, and friends are not the target. Every channel has to borrow someone else's audience (launching.md rules 0–2).
- B2 First candidates are already watching "spot the mistake" and Use of English short videos. Creators with 15K–364K followers post exactly Tuxie's format, and none of them is Czech.
- Czech 2027 B2 First sessions (British Council CZ, launch-channels §4a): Prague computer-based 16/01, 22/01, 13/02, 19/02, 12/03, 09/04, 24/04, 14/05, 12/06; Brno paper 12/03, 29/05, 19/06; plus Ostrava, Pardubice, Zlín and others. Candidates revise all spring, so **launch the first week of January** and catch the Feb/Mar sittings.
- Generic outreach gets about 0% replies, because vibe coders flood DMs. Every message is personal, short, true, and asks before it pitches (The Mom Test).
- The true story: Jakub passed C1 at 17 and still misses subtle slips. Don't invent a retake.

## Before anything goes out (agent work)
1. A trustworthy link (Beacon "trustworthy domain") with `?src=` tags per channel, so every visit is counted by source. Counting is live already.
2. The success target is agreed (Beacon "success target"): 20 strangers who finish a round and come back on a later day, within 14 days.
3. Every team browser is excluded on the domain strangers get: open it once with `?team=1` on Jakub's Mac Chrome, iPhone and hal3000, and in every agent browser profile. The flag is per domain, so a new custom domain needs this again.
4. PostHog (EU, free plan, 1 project shared with KhaZix watch; filter Tuxie by host): cookieless tracking and session replay switched on 2026-12-17; replay kept 30 days, events 1 year (free plan); client IP not discarded project-wide because KhaZix uses geo. Key in `.env.production`; `npm run deploy` refuses a build without it.
5. Open risk, not solved: many B2 First candidates are under 15, the Czech age to consent alone (GDPR Art. 8, Czech law 110/2019 §7); the replay yes may need a parent's yes for them.
6. The offer text matches reality. The daily drill email is either built or no longer promised.

## Channels, in order of expected strangers per hour of Jakub's time

### 1. Short videos ("spot the mistake")
- Why: TikTok and Reels push posts to strangers without followers. The format is proven on B2 First accounts (launch-channels §2, §5).
- ⏸️ Not now (Jakub 2026-12-16): no finished videos or assets while the app's design still changes; at most a rough wireframe of the clip format. Text scripts for 14 clips (no video) are in `docs/launch-drafts.md` §1. Later: 🤖 agents render vertical 10-second clips straight from bank sentences: the sentence appears, then a pause with "spot the slip", then the reveal and Tuxie. Each comes with a caption, B2 First hashtags (#b2first #fce #cambridgeexams #useofenglish #englishgrammar) and a link-in-bio `?src=tiktok`.
- 👤 Jakub: create the TikTok and Instagram accounts (his login), then post 1 a day for 14 days. Agents prepare everything, so posting is a 1-minute job.
- A series, not one post (rule 3). Measure visits from `src=tiktok` and `src=instagram`.

### 2. Creators who already have the audience
- Targets (launch-channels §2): @b2.first.c1.advan (15.5K, Use of English drills, closest format), @englishbysteph (76.4K, FCE), @robinlingoelevator (17.4K, Cambridge quizzes), @learningenglishwithmax (364K, FCE trainer).
- 🤖 Drafts per creator: `docs/launch-drafts.md` §2. The first message is a question about their followers, never a pitch or an ask to post.
- 👤 Jakub: watch 2–3 of their videos, write the first line himself (a real opinion; we don't invent one), then send from his account, one creator a day. The first goes by 2026-12-18 (the task's Done-test: first message within 48 h of the plan). It is a question with no link, so it isn't the launch and doesn't wait for the domain.

### 3. Teachers and schools in Czechia
- One teacher reaches a whole class. London Institute starts its winter FCE course on 11 Jan 2027, so timing fits.
- **No cold email.** Czech law 480/2004 §7(2) needs prior consent for commercial email, B2B included (ai-brain `knowledge/reference/outreach-law/cz-sk.md`).
- **Calls only on Jakub's go.** Our notes disagree: `cz-sk.md` puts a call to a school's own published number outside §96; `cold-outreach.md` reports ČTÚ fines (from law blogs, decisions not read) and says treat such calls as needing consent. Default: no calls.
- 🤖 Call script and the after-consent email: `docs/launch-drafts.md` §3. The call asks how students practise Use of English between lessons, then asks permission to email the link (fixed ASCII tag per school, e.g. `?src=cz-london-institute`; list in the drafts).
- 👤 Jakub: if he says go, call the 8–9 schools that confirm FCE prep (2 minutes each), 4–8 Jan, before London Institute's course starts on 11 Jan; email only those who said yes.

### 4. Communities (Facebook groups first, Reddit weak)
- Found (launch-channels §1a–1c): the real FCE crowd is in private Facebook groups (20K, 14K, 12K members; posting needs admin approval). In Czechia: maturita groups (4.7K, 1.1K) and "Učitelé angličtiny" (3.8K, public, teachers). Reddit is weak: r/EnglishLearning 740K but 1 FCE post in 500, and link posts are likely removed; r/IELTS, r/TEFL, r/ENGLISH ban promotion; no exam subreddit. Czech forums barely discuss FCE.
- 🤖 Ask group admins first (Mom Test style), never post cold.
- 🤖 Draft a finding-first post (rule 4), for example: "I tracked which B2 First slips people miss most in 500 answers: here are the top 5". This needs real answer data first, so it comes after channels 1–3 bring traffic. Check account karma and rules before writing (rule 9).
- 👤 Jakub: post from his accounts; agents answer comments with him.

### 5. Search pages (slow, compounding)
- 🤖 2–3 pages such as "Most common B2 First grammar mistakes (with practice)", built from bank sentences and answer data. Later, not week 1.

## Jakub's steps only (the cards he'll get)
1. Agree the success target (one tap). Beacon "success target" holds it.
2. Pick the link domain (one tap; a subdomain is free). Beacon "trustworthy domain" holds it.
3. Once the design settles: say go to render the 14 clips (scripts in `docs/launch-drafts.md` §1), then create TikTok and Instagram accounts for Tuxie (about 10 minutes).
4. Post one prepared clip a day (1 minute a day, 14 days).
5. Send 4 prepared creator messages, one a day, the first by 2026-12-18 (write each first line yourself).
6. Decide on the Czech schools: call them (legal grey zone, see channel 3), or skip for now (default). If calling: 8–9 calls of 2 minutes in early January.

## Money (Jakub OK 2026-12-16: ~€9 one-time exam pass, only after the success target is met)
Jakub's goal: earn something, not a big business. Nothing paid until the success target is met (20 returning strangers), because his last four launches got 0–3 strangers and a paywall would test nothing.
- Model: a one-time "exam pass" (all topics until your exam date), not a subscription, because candidates leave after the exam. Free: the first topics or one round a day.
- Price anchor (App Store snapshots, 2026-12-16, unverified per region): Cambridge's own self-study tool US$7 for 1 month; "English B2 FCE" lifetime $10–25; "Cambridge B2 First Practice" one-time $20–23; "Use of English PRO" lifetime $40. Pick: about €9 (Jakub OK).
- Needs first: more content (80 sentences in 4 topics today; Beacon "8 new grammar topics") and a checkout through a seller that handles EU VAT.
- Second line: a class pack for teachers from channel 3, priced after the first teacher uses it.
- Rough math: €500 a month ≈ 55 passes ≈ 1,100–2,750 players a month at a 2–5 % buy rate (typical freemium range, not measured for Tuxie).

## Not doing
- Messaging friends as the launch. Paid ads before the funnel converts (rule 15). Mass DMs. Invented stories. Cold email to Czech schools (needs consent).
