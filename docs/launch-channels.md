# Tuxie launch channels

**checked 2026-12-16**

Rules for this file: every fact has a source URL (full list in section 6). Anything I could not open is marked "blocked, not checked" or "not checked". Nothing here is a guess. Where a number comes from a search-result snippet rather than a page I opened, it says so.

Important context: today is 2026-12-16, so "spring 2026" exam dates are already in the past. I did not research them.

---

## 1. Online communities

### Reddit: blocked, not checked

I tried three routes and all failed, so I have **no verified subreddit sizes, activity or self-promotion rules**:

- `https://old.reddit.com/r/EnglishLearning/about.json` through WebFetch: "Claude Code is unable to fetch from old.reddit.com".
- `https://www.reddit.com/r/EnglishLearning/about.json` with curl: HTML page "whoa there, pardner! Your request has been blocked due to a network policy".
- `https://www.reddit.com/r/EnglishLearning/about/rules.json` in Chrome: "Claude cannot access this site".
- Web searches for a Cambridge or FCE subreddit returned no Reddit pages at all, so I found no evidence that a dedicated B2 First subreddit exists. That is not proof that none exists.

The only Reddit figure I saw: a search snippet said a third-party directory lists r/EnglishLearning at "about 450K members". I did not open that directory and the date is unknown, so treat it as unverified.

To do by a human or by a session that can reach Reddit: r/EnglishLearning, r/ENGLISH, r/IELTS, r/TEFL, r/ESL_Teachers, r/languagelearning, r/CzechRepublic, r/czech. Copy the rules text exactly from each sidebar.

### Other communities

| Name | URL | Size | Activity | Self-promotion rule | Status |
|---|---|---|---|---|---|
| English with Chandra, "B2 First Exam Prep Community" (teacher-run, Thinkific) | https://english-with-chandra.thinkific.com/products/communities/b2-community | not checked | not checked | not checked | Found in search result only; snippet says it is a free community for Reading and Use of English and Listening practice. Page not opened. |
| IELTS prep Discord (neighbour exam, not B2 First) | https://discord.com/servers/ielts-prep-868524158743633981 | 36,258 members, 2,081 online (search snippet, not opened) | online count only | not checked | Neighbour audience, not Cambridge. |
| Discord, B2 First / FCE specific | n/a | n/a | n/a | n/a | One search ("Discord server Cambridge exam preparation B2 First FCE community") found none. Only GCSE, IGCSE, A Level and IELTS servers. Discord's own directory search was not tried. |
| Facebook groups | n/a | n/a | n/a | n/a | Not attempted. Facebook needs a login, I did not try to open any group. Not checked. |
| Czech and Slovak communities | n/a | n/a | n/a | n/a | Not checked. I ran no Czech or Slovak search for forums, Discord or Facebook groups. |

### 1a. Reddit, gap-fill 2026-12-16 (read with the `reddit` CLI on the Mac)

The WebFetch and Chrome blocks above still stand. The `reddit` CLI reads Reddit through the Arctic Shift archive (and redlib mirrors for rules), so it works. Subscriber counts come from Arctic Shift's subreddit records, last updated by the archive on 2026-11-23 (`https://arctic-shift.photon-reddit.com/api/subreddits/search?subreddit_prefix=<name>`), so they are about 3 weeks old. Post counts come from `reddit search " " r/<sub> --json`, which returns the newest 500 posts (r/ENGLISH and r/learnczech timed out, so I used `reddit r/<sub>`, newest 100). I matched titles locally with the pattern: fce, b2 first, first certificate, b2first, cambridge, cae, c1 advanced, use of english, b2.

| Subreddit | Subscribers | Window pulled | Titles about Cambridge exams or B2 | Of those, FCE or B2 First |
|---|---|---|---|---|
| r/EnglishLearning | 739,892 | 500 posts, 2026-12-06 to 12-16 (about 50 a day) | 11 mention Cambridge, CAE, FCE or B2 (2.2%) | 1 ("FCE website and textbooks PDFs"); 0 say "B2 First" |
| r/IELTS | 137,078 | 500 posts, 2026-11-30 to 12-16 | 4 (0.8%), all other tests or "Cambridge" practice papers | 0 |
| r/TEFL | 102,693 | 500 posts, 2026-10-08 to 12-16 | 2, neither is an exam thread | 0 |
| r/ENGLISH | 193,772 | newest 100, 2026-12-12 to 12-16 | 3, all the same duplicated "grammar to B2" post | 0 |
| r/czech | 646,805 | 500 posts, 2026-12-11 to 12-16 | 0 (one "maturitni cetba" post, not English) | 0 |
| r/learnczech | 10,669 | newest 100, 2026-10-07 to 12-16 | 3, all about Czech-language B2 | 0 |
| r/Cambridge | 113,023 | 500 posts, 2026-11-02 to 12-16 | 0. This is the city of Cambridge, UK, not the exam. | 0 |
| r/czechrepublic | 54,531 | not pulled | not checked | not checked |
| r/FCE | not fetched | 500 posts, 2013-12-14 to 2025-08-07 | Not the exam: the newest post is about game multiplayer port-forwarding (a video game). | 0 |

No subreddit named CambridgeEnglish, FCE (exam), B2First or CambridgeExams exists in Arctic Shift (prefix searches returned empty, or one with 1 to 9 members: r/Cambridge_Exams has 1, r/cambridgeexam has 9). `reddit find "FCE B2 First exam"` and `reddit find "Cambridge B2 First preparation"` returned Indian banking-exam and UK medicine-interview subs: not useful.

**Reading:** B2 First is rare on Reddit. The best case, r/EnglishLearning, had one FCE-titled post in 10 days. Reddit is not a place where FCE candidates gather, and every large English sub is hostile to promotion (rules below).

**Example threads** (comment counts as of 2026-12-16; none of these is a pure B2 First thread):

1. https://www.reddit.com/r/EnglishLearning/comments/1yigqib/should_i_change_my_teacher_before_starting_cae/ , "Should I change my teacher before starting CAE preparation?", 2026-12-11, 7 comments.
2. https://www.reddit.com/r/EnglishLearning/comments/1ygr8tp/fce_website_and_textbooks_pdfs/ , "FCE website and textbooks PDFs", 2026-12-09, 0 comments. The only FCE-titled post in the sample.
3. https://www.reddit.com/r/EnglishLearning/comments/1yl4211/i_did_the_cambridge_c1_exam_results_in_december/ , "I DID THE CAMBRIDGE C1 EXAM (Results in December 28th)", 2026-12-15, 3 comments.
4. https://www.reddit.com/r/IELTS/comments/1yelvnx/people_who_have_taken_a_cambridge_english_exam/ , "People who have taken a Cambridge English exam, what was it actually like?", 2026-12-06, 2 comments.
5. https://www.reddit.com/r/EnglishLearning/comments/1ygsr9x/i_feel_stuck_at_b2_and_i_need_to_be_c1/ , "I feel stuck at B2 and I need to be C1", 2026-12-09, 0 comments (B2 learners, no exam).

**Self-promotion rules**, quoted from `reddit rules r/<sub>` (live via redlib mirror https://redlib.reallyaweso.me, 2026-12-16). Karma and account-age gates are mod-only and not visible.

| Subreddit | Rule text | Verdict for Tuxie |
|---|---|---|
| r/EnglishLearning | Rule 2 "Spam": "Comments to substantial outside resources may be marked as spam and removed. No AI slop allowed." No explicit self-promotion rule, no wiki read. | Risky. A link post is likely to be removed as spam. |
| r/IELTS | Rule 1: "No promoting unreliable or experimental apps, no beta testing... asking people for their opinions about your tool". Rule 2: "No promotions/selling! Linking to official/qualified/ badged teacher content only!" Rule 11: "Posts about other tests... will be removed." Rule 14: "no business!" | Closed. Also wrong exam. |
| r/TEFL | Rule 3: "Self-promotion or promotion of any sort is banned... posting links to personal blogs/sites". | Closed. |
| r/ENGLISH | Rule 2: "No self-promotion, advertising, job offers, or solicitation... Stealth marketing is prohibited... Market research and feedback requests may be removed under this rule." | Closed. |
| r/czech | Rule 3: "No spam and advertising. Do not promote content without letting the mods know." Rule 5: posts must relate to the Czech Republic. | Only with mod permission, and off-topic for an English app. |
| r/Cambridge | Seven rules, none on apps. Rule 6: removed if "not related to Cambridge, UK". | Wrong audience (the city). |
| r/CambridgeExams | `reddit rules` returned "no rules found" (Apify 403). Sub is empty anyway. | n/a |

### 1b. Facebook groups, gap-fill 2026-12-16 (Claude in Chrome, logged-in, read only)

Method: opened `https://www.facebook.com/search/groups/?q=<query>` and read the result list. I did not open any group, join, react, post or message. Facebook's interface was in Czech. The page showed notification and message badges; I recorded none of it. Member counts are as shown in the search card (Czech "tis." = thousand). "Posts per day" appears only on some cards. Queries run: "FCE B2 First", "Cambridge exam", "FCE příprava", "Cambridge zkoušky", "angličtina matura B2". Not run: "B2 First" alone. "Cambridge zkoušky" returned only 4 small groups.

**B2 First / FCE groups (all international, English-language)**

| Group | URL | Members | Access | Posts per day |
|---|---|---|---|---|
| FIRST CERTIFICATE FCE GRAMMAR & VOCABULARY B2 CAMBRIDGE ENGLISH | https://www.facebook.com/groups/fcetest/ | 20,000 | private | not shown |
| B2 FIRST \| Cambridge English(FCE) Preparation Group | https://www.facebook.com/groups/1774855952548246/ | 14,000 | private | not shown |
| B2-First - FCE- First Certificate | https://www.facebook.com/groups/476375503047128/ | 12,000 | private | not shown |
| Success With Cambridge English Examinations FCE CAE CPE | URL not captured | 8,700 | public | 10+ |
| B2 First (FCE) Cambridge English Exam | https://www.facebook.com/groups/b2first/ | 2,100 | private | not shown |
| TEAM B2 FIRST (FCE) - ANH NGỮ CIE&SIT (Vietnamese) | https://www.facebook.com/groups/1194759694221561/ | 534 | public | not shown |
| engxam \| Speaking (B2 First FCE) | https://www.facebook.com/groups/694604885196280/ | 34 | public | not shown |

Larger groups that include FCE but are not B2 First-specific: CAMBRIDGE EXAMS EN TUCUMAN (KET, PET, FCE, CAE, CPE), Argentina, 112,000, private, 20+ a day; Cambridge English C1/C2, 104,000, public; Cambridge English Starters, Movers, Flyers, KET, PET, 26,000, public, 10+ a day (young learners, wrong level). Group URLs for these not captured.

**Czech-language groups found** (no Czech group is named "FCE" or "B2 First" with real size)

| Group | URL | Members | Access | Posts per day |
|---|---|---|---|---|
| Hledám učitele, hledám studenty - jazyky, doučování, příprava na ... | URL not captured | 20,000 | public | 10+ |
| Učitelé angličtiny - rady, tipy | https://www.facebook.com/groups/223695065089955/ | 3,800 | public | 4 |
| MATURITA 2027 - příprava na maturitu | https://www.facebook.com/groups/788301129081498/ | 4,700 | private | 2 |
| MATURITA 2027 - příprava na maturitu (second group) | https://www.facebook.com/groups/1088267675052714/ | 1,100 | public | 5 |
| Anglictina Zdarma | https://www.facebook.com/groups/anglictinazdarma/ | 1,500 | public | not shown |
| 2AJ304 Příprava na FCE II (a university course group) | URL not captured | 229 | public | not shown |
| BPA zkoušky Cambridge | URL not captured | 48 | public | not shown |
| Zkoušky Cambridge English na FMV VŠE | URL not captured | 4 | public | not shown |

"F1 CZ/SK Club" matched the search for "FCE B2 First" but it is a Formula 1 fan group: not relevant.

**Reading:** the real B2 First crowd on Facebook is international (12,000 to 20,000 per group), all but one private, so a post needs a join request and the admin's permission. Czech candidates have no dedicated FCE group of size. Closest Czech fits: "Učitelé angličtiny - rady, tipy" (teachers, 3,800, public) and the maturita groups (students who may take FCE instead of the English maturita). Self-promotion rules were not read because I did not open any group.

### 1c. Where Czech and Slovak students discuss the exam, gap-fill 2026-12-16

Searches (WebSearch, standard mode): "FCE příprava B2 First zkouška zkušenosti fórum"; "B2 First zkouška zkušenosti reddit OR forum OR diskuze Modrý koník OR emimino FCE"; "maturita angličtina B2 certifikát FCE diskuze studenti discord OR reddit OR fórum". Facebook search terms are in 1b.

- **Forums:** thin. Only two forum-style hits:
  - https://www.poradte.cz/skola/15882-zkousky-fce.html : a short poradte.cz thread asking about starting FCE preparation; one reply suggests a B2 grammar book and films with subtitles. The search summary was all I read, not the page.
  - https://www.modrykonik.sk/forum/studium-skoly-a-vysoke-skoly/jazykova-skuska/ : Modrý koník (Slovak site), thread comparing the Slovak state B2 exam with Cambridge B2. Summary only, page not opened.
  - emimino: no result for FCE or B2 First.
- **Reddit (Czech):** r/czech (646,805) had 0 exam-related titles in 500 recent posts. r/learnczech (10,669) is about learning Czech, not English. r/Cesko exists only as an old archive (33 posts, newest 2020). See 1a.
- **Discord (Czech):** not searched beyond the one query above, which returned no Discord result. Not found.
- **Maturita link:** a finance.cz PR article and the Cambridge Czech leaflet say many Czech schools accept FCE in place of the maturita English exam (not universal): https://www.finance.cz/pr-clanky/503114-maturita-z-anglictiny-fce and https://www.cambridgeenglish.org/cz/Images/459418-cambridge-english-qualifications-general-leaflet.pdf. This explains why the maturita Facebook groups in 1b are the closest Czech audience. Stated from search summaries, pages not opened.
- **Slovak:** only the Modrý koník thread above. Nothing else found.

**Reading:** Czech FCE candidates talk mostly inside Facebook maturita and teacher groups and inside schools, not on public forums or Reddit. Public Czech FCE discussion is close to nonexistent in what I could reach.

---

## 2. Short-video and Instagram creators

All numbers below were read from TikTok profile pages and Instagram meta descriptions on 2026-12-16 in Jakub's Chrome. TikTok shows follower counts, total likes, and a number on each video card. On search cards the number is unlabelled (it sits next to "Top liked" where it is clearly likes); I call it "card number". Profile-grid numbers are view counts.

| # | Handle | Platform | Followers | Content note |
|---|---|---|---|---|
| 1 | @learningenglishwithmax ("Learning English With Max") | TikTok | 364.2K (1.7M likes) | FCE and CAE trainer, "helped over 800 students". Free B2 First class promos; top-liked search result 388.1K likes (2022-11-17). Grid shows videos at 3.3M and 4.7M views. Not spot-the-mistake. |
| 2 | @totogoldar ("Toto Goldar") | TikTok | 126K (3.9M likes) | Spanish-language. A search snippet said he posts FCE speaking tips. His bio does not mention Cambridge, so fit is unverified. |
| 3 | @englishbysteph ("English by Steph") | TikTok | 76.4K (462.6K likes) | Playlists: Use of English (17 posts), Grammar (11), Exam tips (6), 364 phrasal verbs (254). Posts use #fce #b2first #cambridgeexams #useofenglish. |
| 3b | @englishbysteph | Instagram | 3,322 | Same handle; I did not confirm it is the same person. |
| 4 | @englishbymariia ("english by mariia") | TikTok | 64.7K (3.7M likes) | Exactly the "can you spot the mistake / put it in the comments" format, but general English, not Cambridge-specific. Card numbers 11.3K (top liked) and 6,503. |
| 5 | @robinlingoelevator ("Robin, Cambridge Exams") | TikTok | 17.4K (476.1K likes) | Cambridge B2/C1 quiz-style questions, e.g. "Is your English level really B2? Then answer this tricky question" (2025-05-27, card number 5,420). Grid shows one video at 179.6K views. Sells a paid programme. |
| 6 | @b2.first.c1.advan ("B2 First C1 Advanced Tips") | TikTok | 15.5K (168.5K likes) | Use of English Part 4 key word transformation drills, e.g. card numbers 636 and 1,845. Closest format match to Tuxie. |
| 7 | @britishacademiadeingles | TikTok | 6.9K (108.8K likes) | Spanish-language online academy preparing Cambridge. Posts under #b2first. |
| 8 | @prepforcambridgeexams ("Ayelén, Cambridge Exams Tutor") | TikTok | 3.8K (62.6K likes) | B2 First tutor, Spanish-speaking audience. Posts under #b2first. |
| 8b | @aye.examprep | Instagram | 3,196 | Same tutor, from her TikTok bio. |
| 9 | @first.cae.anto ("Antonela, CambridgeExam Tutor") | TikTok | 2.6K (15.1K likes) | B2 First and C1 Advanced tutor, Spanish-language. |
| 10 | @david.b2english | TikTok | 1.5K (76.7K likes) | B2 English coach, author of the PassFirst product (passfirst.site). Possible competitor. |
| 11 | @english.exams ("English Exam FCE/CAE/IELTS") | TikTok | 624 | FCE listening practice; links a YouTube channel. |
| 12 | @levoopenglish ("Levoop") | TikTok | 72 | Posts "Can you spot the mistake in this B2 First (FCE) sentence?" (dates 11-23 and 12-7, card numbers 6 and 11). Tiny account, but the same format as Tuxie. Free B1/B2/C1 practice at levoop.com, so a direct competitor. |
| 13 | @smashenglish ("SMASH English") | TikTok | not checked | "An ALL TOO COMMON B2 First Key Word Transformation Mistake!" (8-27, card number 72). |
| 14 | @cambridgeenglish ("Learning English with Cambridge") | Instagram | 850K | Official Cambridge account. Large reach but a brand account, not a creator. |

Also seen, general English spot-the-mistake: @english_beginner2022 (card number 7), @elmaz.english (card number 53). Followers not checked.

Not checked: YouTube Shorts (no channel opened), and Instagram profiles for @learningenglishwithmax and @robinlingoelevator (page returned no description, so the handles may not exist).

Best fit for approaching: nothing here is Czech. Every creator found is Spanish-speaking or international. No Czech FCE creator was found in this pass (not searched for specifically).

---

## 3. Czech schools and teacher networks

Contact column: the URL is the school's homepage from the listing, unless stated. I did **not** open individual contact pages. Prices and dates are from the listing as of 2026-12-16.

| # | School | City | Runs FCE prep? | URL |
|---|---|---|---|---|
| 1 | London Institute Praha | Praha 1 | Yes. Winter course 11.1.-10.3.2027, 7,700 CZK, online or in person. Spring course 15.3.-2.6.2027, 9,400 CZK. | http://www.londoninstitute.cz |
| 2 | Bohemia Institut | Praha 10 | Yes. Half-year FCE course 8.2.-4.6.2027, 5,040 CZK, 32 h. | http://www.bi.cz |
| 3 | AKCENT International House Prague | Praha 4 | Listed as an FCE provider; course price not shown. | http://www.akcent.cz |
| 4 | EnglishStay | Praha 1 | Yes. "FCE B2 First practice", 28.2.-5.3.2027, price shown as 0 Kč (treat as unclear). | http://www.englishstay.cz |
| 5 | Skolapark (P.A.R.K.) | Brno and online | Yes. B2 First short courses, dates for autumn 2026 and winter 2027. | https://www.skolapark.cz/skola/priprava-na-zkousky-cambridge-english |
| 6 | Masaryk University language centre (Jazykové centrum) | Brno | Yes. Cambridge prep course 29.9.2026-2.6.2027, from 6,026 Kč. | https://jazykovka.phil.muni.cz/jazykove-kurzy/pripravne-kurzy-ke-zkouskam-cambridge |
| 7 | Jazyková škola s právem SJZ Brno | Brno | Yes. Morning FCE course 21.9.-9.12.2026, 9,400 Kč (via jazykovezkousky.cz). | http://www.sjs-brno.cz |
| 8 | ILC Brno | Brno | Yes, but the listing is for 2024-2025, so it may be out of date. | https://www.ilcbrno.cz/cz/kurzy/deti-a-mladez/pripravne-kurzy-ke-zkouskam-pro-deti-a-mladez/zkousky-vseobecne-anglictiny-cambridge/b2-first-fce/tfcea-uc_1630 |
| 9 | Škrivánek | Praha, Brno, Plzeň, Hradec Králové, Pardubice | Exam registration, not a course. Page says "New exam dates are being prepared." | https://skrivanek.cz/en/contact-information/ |
| 10 | British Council Czech Republic | Praha, Brno, Ostrava and more | Exam centre, plus a prepare page. | https://www.britishcouncil.cz/en/exam/cambridge/prepare |
| 11 | University of Economics (VŠE), Dept of English | Praha | Offers the exam; page last updated 2019, no dates. | https://kaj.vse.cz/english/exams-offered/b2-first-fce/ |
| 12 | University of West Bohemia (ZČU) | Plzeň | Yes, a 3-week full-day FCE prep course, 9,490 CZK (8,490 students). Date not checked. | https://isls.zcu.cz/nazev-kurzu-anglictina-priprava-na-fce-first-certificate-in-english-tritydenni-celodenni-kurz-b1-b2-en04/?lang=en |
| 13 | Studyline | Praha, Brno | English A1-B2; FCE not stated. | http://www.Studyline.cz |
| 14 | Jazyková škola s právem SJZ hl. m. Prahy | Praha 1 | General English; FCE not stated. | http://www.sjs.cz |
| 15 | MKM Jazyková škola | Brno | General post-maturita; FCE not stated. | http://www.mkm.cz |
| 16 | Lingua Zlín | Zlín | General post-maturita; FCE not stated. | http://www.elingua.cz |
| 17 | ASLAN | České Budějovice | General post-maturita; FCE not stated. | http://www.aslan.cz |
| 18 | OA, SOŠ a JŠ Hradec Králové | Hradec Králové | General advanced course; FCE not stated. | http://www.oahk.cz |

Named as FCE providers without a URL on the listing: Hello Language Centre, Evropské vzdělávací centrum, Lingua Centrum, Jazyková škola AQAP (Plzeň), Jazyková škola Spěváček (České Budějovice), "Angličtina s Pájou" (České Budějovice). Those last three come from a search summary, not from a page I opened.

Rows 13-18 are schools that appear on the FCE listing but whose offer I could not confirm as FCE-specific. The firm count of schools with confirmed FCE prep is 8 to 9 (rows 1-8 and 12).

### 3a. Contact pages for the 9 schools with confirmed FCE prep, 2026-12-16

Business contacts only. Opened with WebFetch. Where my first guessed URL returned 404 I say so.

| # | School | Contact page opened | Public email | Form | Named contact |
|---|---|---|---|---|---|
| 1 | London Institute Praha | https://londoninstitute.cz/kontakt/ | info@londoninstitute.cz | Yes, on the page (fields: name, e-mail, course, message) | none listed |
| 2 | Bohemia Institut | https://www.bi.cz/kontakt/ | info@bi.cz | none | none listed |
| 3 | AKCENT International House Prague | https://www.akcent.cz/en/contact returned "Stránka nenalezena" but showed footer details; menu says /en/o-nas-detail/kontakt | akcent@akcent.cz | none found | none listed |
| 4 | EnglishStay | https://www.englishstay.cz/kontakt | info@englishstay.cz | Yes, on the page | Ing. Tomáš Voříšek, ředitel a koordinátor (director and coordinator) |
| 5 | Skolapark (P.A.R.K.) | https://www.skolapark.cz/skola/priprava-na-zkousky-cambridge-english (https://www.skolapark.cz/kontakt returned 404; the page links https://www.skolapark.cz/skola/kontakty) | infobrno@skolapark.cz | no contact form; enrolment form at /skola/prihlaska-ke-studiu | none ("kancelář JŠ P.A.R.K.") |
| 6 | Masaryk University language centre | https://jazykovka.phil.muni.cz/jazykove-kurzy/pripravne-kurzy-ke-zkouskam-cambridge (https://jazykovka.phil.muni.cz/kontakty returned 404) | pilarova@phil.muni.cz | Yes, on the course page | Markéta Pilařová (named for these Cambridge courses) |
| 7 | Jazyková škola s právem SJZ Brno | https://www.sjs-brno.cz/kontakt | sjs-brno@sjs-brno.cz | Yes ("Kontaktní formulář") | none listed |
| 8 | ILC Brno | https://www.ilcbrno.cz/ (https://www.ilcbrno.cz/cz/kontakt returned 404; contact page given as https://www.ilcbrno.cz/cz/kontakty) | info@ilcbrno.cz | Yes, on the homepage | none listed |
| 12 | University of West Bohemia, ISLS (Plzeň) | https://isls.zcu.cz/kontakt | isls@ujp.zcu.cz | none found | Bc. Zdeňka Hončarová, main coordinator ("Hlavní koordinátorka MLJŠ"); English: Mgr. Vendula Kokošková |

Phone numbers were also shown on most pages; I left them out. EnglishStay's page also lists two other staff roles, not recorded here.

### Teacher networks

- **AMATE is not the English-teachers association.** A directory (tirfonline.org) describes AMATE as the "Association of Teacher Educators" (Asociace metodiků). The Association of Teachers of English of the Czech Republic is ATECR, founded January 1990. Source: https://www.tirfonline.org/resource/asociacemetodiku-association-of-teacher-educators-amate/ and https://www.tirfonline.org/resource/association-of-teachers-of-the-czech-republic-atecr/. The directory suggested amate.cz and atecr.com as their sites; I did not open either.
- British Council CZ teacher pages: not checked.
- ELT Facebook groups: not checked (see section 1).
- Cambridge's Czech pages: https://www.cambridgeenglish.org/cz/learning-english/where-to-prepare/index.aspx names no schools (I opened it).

---

## 4. Exam timing

### Czech-specific dates: not found

- The British Council CZ page https://www.britishcouncil.cz/en/exam/cambridge/dates-fees-locations says sessions run in Prague, Ostrava, Brno and other hubs, with a fee of **5,780 CZK** for B2 First / B2 First for Schools (digital or paper). The date list itself does not appear in the page text I could read, and the registration tool at /rex-cj returned "page does not exist".
- The British Council timetable PDFs for August-December 2026 exist (https://www.britishcouncil.cz/sites/default/files/timetable_deadlines_2026_aug-dec.pdf) but both fetch attempts timed out. I have no Czech January-June 2027 timetable.
- Blocked, not checked: Czech B2 First dates for early 2027.

### Official Cambridge B2 First paper dates for 2027 (global calendar)

Source: https://www.cambridgeenglish.org/Images/743891-examination-dates-2027.pdf (text read from the downloaded PDF, "Version 1 2025"). The PDF tells candidates to contact exam centres, because not every centre offers every date.

| Month | B2 First paper dates 2027 |
|---|---|
| Feb | Sat 27 |
| Mar | Fri 12 |
| Apr | Sat 17 |
| May | Sat 15, Sat 29 |
| Jun | Tue 8, Sat 19 |
| Jul | Thu 29 |
| Aug | Thu 26 |
| Oct | Sat 9 |
| Nov | Sat 6, Tue 23 |
| Dec | Sat 11 |

### 4a. Czech B2 First dates for January to June 2027, gap-fill 2026-12-16

Source: British Council CZ spreadsheet, linked from https://www.britishcouncil.cz/en/exam/cambridge/dates-fees-locations as "deadlines_jan-jun_2027.pdf": https://www.britishcouncil.cz/sites/default/files/deadlines_jan-jun_2027_0.pdf (6 pages, titled "Deadlines Jan-Jun 2027.xlsx"). Chrome showed it as images, so I read it from screenshots of pages 1 to 5. Text extraction and WebFetch failed (timeout). Page 6 and the Plzeň, Zlín (part) and České Budějovice (part) rows were not read. "CB" = computer-based, "PB" = paper-based. "FCE" in the file = B2 First. "Closing" = registration deadline; "late" = late deadline where the file shows one. Dates are day/month/2027. The Ostrava rows show exam dates with the year 2026 (16/01, 20/02, 17/04, 15/05) while their results windows are in 2027, so I read these as typos for 2027 but cannot confirm it.

| Centre | Mode | B2 First exam date: closing (late closing) |
|---|---|---|
| Prague | CB | 16/01: 30/12/2026; 22/01: 06/01; 13/02: 28/01; 19/02: 03/02; 12/03: 24/02; 09/04: 24/03; 24/04: 08/04; 14/05: 28/04; 12/06: 27/05 |
| Prague | PB | 19/06: 11/05 (25/05) |
| VŠE (Praha) | CB | 15/01: 30/12/2026; 17/04: 01/04; 15/05: 29/04; 17/09: 02/09 (listed, no windows yet) |
| Brno | PB | 12/03: 04/02 (16/02); 29/05: 21/04 (05/05); 19/06: 11/05 (25/05) |
| Ostrava / Frýdek-Místek | CB | 20/03: 10/03 (16/03); 19/06: 09/06 (15/06) and a second 19/06 row: 11/05 (25/05); also 16/01, 20/02, 17/04, 15/05 with the year typo above |
| Pardubice | PB | 12/03: 07/02 (19/02); 08/06: 06/05 (15/05) |
| Zlín | CB | 08/01: 20/12/2026; 25/01: 10/01; 18/03: 10/03; 11/05: 25/04 |
| Jihlava | CB / PB | CB 29/05: 20/05; PB 19/06: 14/05 (28/05) |
| České Budějovice | PB | 12/03: 11/02 (23/02); further rows not read |

B2 First for Schools (FCEfS) runs on separate dates (for example Prague CB 23/01, 20/02, 20/03, 17/04, 15/05, 18/06; Brno PB 19/05); full list not recorded.

Cross-check against the Cambridge global paper calendar in section 4: Czech paper (PB) B2 First dates seen are 12/03, 29/05 and 19/06, and the global calendar lists Fri 12 Mar, Sat 29 May and Sat 19 Jun, so they match. Computer-based dates are not on that global PDF.

**Registration lead time:** about 2 to 4 weeks before the exam for computer-based (for example Prague 12/03 closes 24/02), 5 to 6 weeks for paper (Brno 12/03 closes 04/02). The nearest sessions to today (2026-12-16) are Prague CB 16/01 (closed 30/12/2026) and Zlín CB 08/01 (closed 20/12/2026).

**Authorised centres other than British Council:** Akademie J. A. Komenského: a search for its Cambridge dates returned nothing about it, so not found. Brno and Ostrava dates above are the British Council's own. Škrivánek still shows "New exam dates are being prepared" (section 6). Other centres: not checked.

### Revision signal from Czech courses (listing, same day)

London Institute winter FCE course starts 11.1.2027, spring 15.3.2027; Bohemia Institut starts 8.2.2027. These suggest learners are revising from January, but that is my reading of course dates, not a Cambridge statement. Which of the dates above Czech centres actually run is not confirmed.

---

## 5. Hashtags and formats for "spot the mistake" English content on TikTok

TikTok hashtag pages did not expose a view count I could read (`/tag/b2first`, `/tag/spotthemistake`, `/tag/fce`, `/tag/spotthemistakes` all returned no count). `#spotthemistake` mostly shows unrelated content (games, family videos), so it is not an English-learning tag. View counts are therefore not given for tags.

**Hashtags seen in captions**

- Cambridge exam: #fce #b2first #b2firstexam #c1advanced #cae #c1exam #c2proficiency #cambridgeexams #cambridgeenglish #useofenglish
- General English: #english #grammar #englishgrammar #englishvocab #englishtok #englishlanguage #englishtips #englishlearning

**Formats seen**

- "Can you spot the mistake in this B2 First (FCE) sentence?" with the answer in comments (@levoopenglish).
- "Find a mistake and write it in the comments" or "Put it in the comments" (@english_beginner2022, @englishbymariia).
- A "tricky question" for B2 level (@robinlingoelevator).
- "An ALL TOO COMMON B2 First Key Word Transformation Mistake!" (@smashenglish).
- Use of English Part 4 pattern drills (@b2.first.c1.advan).

**Three examples** (numbers are the card number shown next to the post, not confirmed to be views)

1. https://www.tiktok.com/@englishbymariia/video/7692368226235501831 , "Let me know in the comments", dated 10-3, card number 11.3K (labelled "Top liked").
2. https://www.tiktok.com/@englishbymariia/video/7682042719471996167 , "Put it in the comments #englishtok #englishlanguage #english #englishtips", dated 9-5, card number 6,503.
3. https://www.tiktok.com/@levoopenglish/video/7716642491725827350 , "Can you spot the mistake in this B2 First (FCE) sentence?", dated 12-7, card number 11. Best format match but low reach.

---

## 6. Everything I opened

Use this to re-check. "Useful" means it fed a fact above. Some TikTok search pages were opened in Jakub's own logged-in Chrome; I did not record anything from his account (notifications etc.).

### Searches run

1. "Cambridge B2 First exam dates 2027 Czech Republic British Council" , useful (found the Cambridge 2027 PDF and BC pages).
2. "subreddit Cambridge B2 First FCE help reddit r/CambridgeExams" , not relevant (no Reddit results).
3. "FCE B2 First tips TikTok Instagram creator grammar "spot the mistake"" , not relevant (exam-prep PDFs only).
4. "reddit r/EnglishLearning members rules self-promotion" , partly useful (the unverified ~450K figure; no rules).
5. "reddit r/cambridgeenglish OR r/FCE OR r/CambridgeEnglish subreddit B2 First" , not relevant (no Reddit pages).
6. "best Instagram TikTok accounts Cambridge B2 First FCE preparation teacher followers" , useful (TikTok handles).
7. "jazykové školy Praha příprava na zkoušku FCE B2 First kurz" , useful (school leads).
8. "AMATE Association of Teachers of English Czech Republic Facebook members" , useful (AMATE vs ATECR; no member count).
9. "Cambridge exam centre Czech Republic list authorised centres B2 First Prague Brno Ostrava Olomouc" , useful (centres, 5,780 CZK).
10. "kurz FCE příprava Cambridge B2 First jazyková škola Brno Ostrava Olomouc Plzeň Praha Akcent Channel Crossings Bell ILC" , useful (Brno and Prague schools).
11. "Discord server Cambridge exam preparation B2 First FCE community" , partly useful (no B2 First Discord; IELTS server and Chandra community).
12. "příprava na FCE kurz Ostrava Olomouc Plzeň České Budějovice Hradec Králové jazyková škola Cambridge B2 First" , partly useful (leads for Plzeň, České Budějovice; from a summary, not opened).
13. "British Council Czech Republic Cambridge exam timetable deadlines January-June 2027 B2 First" , useful only to confirm no Czech 2027 timetable surfaced.

### Pages and posts

| URL | What I saw | Date seen | Useful |
|---|---|---|---|
| https://www.cambridgeenglish.org/Images/743891-examination-dates-2027.pdf | Cambridge 2027 exam calendar, B2 First list of 13 dates | 2026-12-16 | Yes |
| https://www.britishcouncil.cz/en/exam/cambridge/dates-fees-locations | Fee table (B2 First 5,780 CZK), hubs Prague, Ostrava, Brno; no date list in page text | 2026-12-16 (WebFetch timed out, then read in Chrome) | Partly |
| https://old.reddit.com/r/EnglishLearning/about.json | Fetch refused | 2026-12-16 | Blocked |
| https://www.reddit.com/r/EnglishLearning/about.json (curl) | "Blocked due to a network policy" page | 2026-12-16 | Blocked |
| https://www.reddit.com/r/EnglishLearning/about/rules.json | Chrome: "Claude cannot access this site" | 2026-12-16 | Blocked |
| https://r.darklab.sh/r/EnglishLearning/about/rules | Reddit mirror, host not found | 2026-12-16 | Blocked |
| https://www.cambridgeenglish.org/cz/learning-english/where-to-prepare/index.aspx | No schools or B2 First named | 2026-12-16 | Not relevant |
| https://www.tiktok.com/@englishbysteph/video/7204137884025179398 | WebFetch got only the page title. Search title shows caption "Saturday night live B2 - jump on!" with hashtags #c1advanced #cae #c1exam #c2proficiency #cpt #fce #b2first #cambridgeexams #englishgrammar #englishvocab #travel #useofenglish | 2026-12-16 | Partly (hashtags) |
| https://www.tiktok.com/discover/b2-english-test | WebFetch got only the page title | 2026-12-16 | Not relevant |
| https://www.tiktok.com/@englishbysteph | 76.4K followers, 462.6K likes, playlists listed | 2026-12-16 | Yes |
| https://www.tiktok.com/@learningenglishwithmax | 364.2K followers, 1.7M likes, "FCE / CAE Trainer", grid views 3.3M and 4.7M | 2026-12-16 | Yes |
| https://www.tiktok.com/@b2.first.c1.advan | 15.5K followers, 168.5K likes | 2026-12-16 | Yes |
| https://www.tiktok.com/@robinlingoelevator | 17.4K followers, 476.1K likes, one grid video 179.6K | 2026-12-16 | Yes |
| https://www.tiktok.com/@english.exams | 624 followers, 1,987 likes | 2026-12-16 | Yes |
| https://www.tiktok.com/tag/b2first | Videos from @prepforcambridgeexams, @britishacademiadeingles, @first.cae.anto, @antonioparlati, @david.b2english; no tag view count | 2026-12-16 | Yes (creator leads) |
| https://www.tiktok.com/tag/spotthemistake | Mostly unrelated accounts (@spotthemistake3, @pomeraniagames and others); no count | 2026-12-16 | Not relevant |
| https://www.tiktok.com/tag/fce | No count shown | 2026-12-16 | Not relevant |
| https://www.tiktok.com/tag/spotthemistakes | No count shown | 2026-12-16 | Not relevant |
| https://www.tiktok.com/search/user?q=b2%20first%20cambridge | Unrelated accounts (e.g. cambridgeuniversity 447.8K) | 2026-12-16 | Not relevant |
| https://www.tiktok.com/search/video?q=spot%20the%20mistake%20english%20grammar%20B2 | Cards from english_beginner2022 (7), englishbymariia (6503, 11.3K top liked), elmaz.english (53 and 346) | 2026-12-16 | Yes |
| https://www.tiktok.com/search/video?q=B2%20First%20can%20you%20spot%20the%20mistake | Levoop cards (6 and 11), Robin card 5420, mariia cards | 2026-12-16 | Yes |
| https://www.tiktok.com/search/video?q=fce%20grammar%20mistakes%20%23b2first | Max cards 342.6K and 388.1K top liked, Robin, others | 2026-12-16 | Yes |
| https://www.tiktok.com/search/video?q=B2%20First%20key%20word%20transformation%20mistake%20%23fce | SMASH English card 72, B2 First C1 Advanced Tips cards 636 and 1,845 | 2026-12-16 | Yes |
| https://www.tiktok.com/@englishbymariia | 64.7K followers, 3.7M likes | 2026-12-16 | Yes |
| https://www.tiktok.com/@prepforcambridgeexams | 3,808 followers, 62.6K likes; IG aye.examprep | 2026-12-16 | Yes |
| https://www.tiktok.com/@first.cae.anto | 2,585 followers, 15.1K likes | 2026-12-16 | Yes |
| https://www.tiktok.com/@david.b2english | 1,468 followers, 76.7K likes, PassFirst | 2026-12-16 | Yes |
| https://www.tiktok.com/@britishacademiadeingles | 6,932 followers, 108.8K likes | 2026-12-16 | Yes |
| https://www.tiktok.com/@totogoldar | 126K followers, 3.9M likes | 2026-12-16 | Partly (FCE link only from a search snippet) |
| https://www.tiktok.com/@levoopenglish | 72 followers, 698 likes, levoop.com | 2026-12-16 | Yes |
| https://www.instagram.com/aye.examprep/ | 3,196 followers, 163 posts | 2026-12-16 | Yes |
| https://www.instagram.com/englishbysteph/ | 3,322 followers, 613 posts | 2026-12-16 | Yes |
| https://www.instagram.com/learningenglishwithmax/ | No description returned | 2026-12-16 | Not relevant |
| https://www.instagram.com/robinlingoelevator/ | No description returned | 2026-12-16 | Not relevant |
| https://www.instagram.com/cambridgeenglish/ | 850K followers, 2,022 posts | 2026-12-16 | Yes |
| https://www.britishcouncil.cz/sites/default/files/timetable_deadlines_aug-dec_2026_0.pdf | Chrome showed no text; WebFetch timed out; curl produced no file | 2026-12-16 | Blocked |
| https://www.britishcouncil.cz/sites/default/files/timetable_deadlines_2026_aug-dec.pdf | WebFetch timed out | 2026-12-16 | Blocked |
| https://www.britishcouncil.cz/en/exam/examination-registration-centres | Not opened (batch stopped before it) | 2026-12-16 | Not checked |
| https://www.britishcouncil.cz/en/exam/cambridge/register | Menu links only; registration tool at /rex-cj | 2026-12-16 | Not relevant |
| https://www.britishcouncil.cz/rex-cj | "The page you requested does not exist" | 2026-12-16 | Blocked |
| https://kaj.vse.cz/english/exams-offered/b2-first-fce/ | General description, last updated 10 April 2019, no dates | 2026-12-16 | Partly |
| https://skrivanek.cz/en/language-school/exams/ | "New exam dates are being prepared" | 2026-12-16 | Yes |
| https://www.jazykovezkousky.cz/FCE | Listing of 14 providers with prices and dates | 2026-12-16 | Yes |
| https://www.tirfonline.org/resource/asociacemetodiku-association-of-teacher-educators-amate/ and https://www.tirfonline.org/resource/association-of-teachers-of-the-czech-republic-atecr/ | Seen only as search results (descriptions of AMATE and ATECR), not opened | 2026-12-16 | Yes, via snippet |
| Search-result pages not opened: skolapark.cz, jazykovka.phil.muni.cz, ilcbrno.cz, isls.zcu.cz, discord.com/servers/ielts-prep-868524158743633981, english-with-chandra.thinkific.com | Facts taken from the search summaries only | 2026-12-16 | Partly |

### Gap-fill 2026-12-16 (second pass)

Searches and commands run:

14. `reddit rules r/EnglishLearning`, `r/Cambridge`, `r/CambridgeExams`, `r/IELTS`, `r/TEFL`, `r/ENGLISH`, `r/czech` , useful (rules text; CambridgeExams "no rules found").
15. `reddit search " " r/<sub> --json` for EnglishLearning, IELTS, TEFL, czech, Cambridge, FCE (500 posts each); ENGLISH and learnczech timed out, so `reddit r/ENGLISH` and `reddit r/learnczech` (100 each); `r/Cesko` (33 posts, old) , useful (title counts in 1a). Output files in the session scratchpad only.
16. `reddit find "FCE B2 First exam"` and `reddit find "Cambridge B2 First preparation"` , not useful (banking-exam and medicine-interview subs).
17. Arctic Shift subreddit prefix searches (curl) for EnglishLearning, IELTS, TEFL, ENGLISH, czech, Cambridge, learnczech, czechrepublic, Cesko, FCE, CambridgeEnglish, cambridgeexams, B2first and others , useful (subscriber counts; no exam subreddit exists).
18. Facebook group searches: "FCE B2 First", "Cambridge exam", "FCE příprava", "Cambridge zkoušky", "angličtina matura B2" , useful (1b).
19. WebSearch "FCE příprava B2 First zkouška zkušenosti fórum" , partly useful (poradte.cz thread).
20. WebSearch "Cambridge B2 First 2027 termíny zkoušek přihlášky uzávěrka Česká republika" , partly useful (confirmed global dates; no Czech deadlines).
21. WebSearch "B2 First zkouška zkušenosti reddit OR forum OR diskuze Modrý koník OR emimino FCE" , not useful (official PDFs only).
22. WebSearch "maturita angličtina B2 certifikát FCE diskuze studenti discord OR reddit OR fórum" , useful (poradte, modrykonik.sk, maturita link).
23. WebSearch "Akademie J. A. Komenského Cambridge FCE B2 First zkouška termíny 2027" , not useful (nothing about the Akademie).

### Pages and posts, gap-fill 2026-12-16

| URL | What I saw | Date seen | Useful |
|---|---|---|---|
| https://old.reddit.com / `reddit rules` via https://redlib.reallyaweso.me | Live rules text for 6 subs (see 1a) | 2026-12-16 | Yes |
| https://arctic-shift.photon-reddit.com/api/subreddits/search?subreddit_prefix=EnglishLearning (and the other prefixes listed in search 17) | Subscribers: EnglishLearning 739,892; IELTS 137,078; TEFL 102,693; ENGLISH 193,772; czech 646,805; learnczech 10,669; cambridge 113,023; czechrepublic 54,531. Records updated 2026-11-23. FCE, CambridgeEnglish, cambridgeexams, B2first: no exam sub. | 2026-12-16 | Yes |
| https://www.facebook.com/search/groups/?q=FCE%20B2%20First | 7 groups, e.g. 20,000, 14,000, 12,000 members; 4 private | 2026-12-16 | Yes |
| https://www.facebook.com/search/groups/?q=Cambridge%20exam | 16 groups; B2 First/FCE ones plus IGCSE and YLE groups | 2026-12-16 | Yes |
| https://www.facebook.com/search/groups/?q=FCE%20p%C5%99%C3%ADprava | 16 groups, mostly SCIO and university groups; one FCE group (229 members) | 2026-12-16 | Partly |
| https://www.facebook.com/search/groups/?q=Cambridge%20zkou%C5%A1ky | 4 groups, all under 50 members except an unrelated 553 | 2026-12-16 | Partly |
| https://www.facebook.com/search/groups/?q=angli%C4%8Dtina%20matura%20B2 | 8 groups, maturita and teacher groups (4,700, 3,800, 1,500, 1,100) | 2026-12-16 | Yes |
| https://www.britishcouncil.cz/en/exam/cambridge/dates-fees-locations (Chrome, second visit) | Links to deadlines_jan-jun_2027.pdf and timetable_deadlines_aug-dec_2026.pdf | 2026-12-16 | Yes |
| https://www.britishcouncil.cz/sites/default/files/deadlines_jan-jun_2027_0.pdf | Opened in Chrome viewer, 6 pages, read pages 1 to 5 as screenshots; WebFetch timed out ("No data for 30s") | 2026-12-16 | Yes (4a) |
| https://londoninstitute.cz/kontakt/ | Email, form, no named person | 2026-12-16 | Yes |
| https://www.bi.cz/kontakt/ | Email, no form | 2026-12-16 | Yes |
| https://www.akcent.cz/en/contact | "Stránka nenalezena" but footer contact shown | 2026-12-16 | Partly |
| https://www.englishstay.cz/kontakt | Email, form, named director | 2026-12-16 | Yes |
| https://www.skolapark.cz/kontakt | 404 | 2026-12-16 | Blocked |
| https://www.skolapark.cz/skola/priprava-na-zkousky-cambridge-english | Email infobrno@skolapark.cz, contact page link | 2026-12-16 | Yes |
| https://jazykovka.phil.muni.cz/kontakty | 404 | 2026-12-16 | Blocked |
| https://jazykovka.phil.muni.cz/jazykove-kurzy/pripravne-kurzy-ke-zkouskam-cambridge | Named contact, email, form | 2026-12-16 | Yes |
| https://www.sjs-brno.cz/kontakt | Email, form | 2026-12-16 | Yes |
| https://www.ilcbrno.cz/cz/kontakt | 404 | 2026-12-16 | Blocked |
| https://www.ilcbrno.cz/ | Email, phone, form on the homepage, contact page link /cz/kontakty | 2026-12-16 | Yes |
| https://www.ilcbrno.cz/cz/kurzy/deti-a-mladez/pripravne-kurzy-ke-zkouskam-pro-deti-a-mladez/zkousky-vseobecne-anglictiny-cambridge/b2-first-fce/tfcea-uc_1630 | 404 on fetch (the listing link no longer works) | 2026-12-16 | Blocked |
| https://isls.zcu.cz/kontakt | Named coordinator, email, subject contacts | 2026-12-16 | Yes |
| curl to https://www.britishcouncil.cz/... (3 URLs) | No response (HTTP 000) | 2026-12-16 | Blocked |
| https://www.poradte.cz/skola/15882-zkousky-fce.html and https://www.modrykonik.sk/forum/studium-skoly-a-vysoke-skoly/jazykova-skuska/ | Seen in search results only, not opened | 2026-12-16 | Partly (summary) |

## 7. Beyond Facebook and Reddit, 2027-01-02

All pages were read through WebFetch, which returns a summary of the page and sometimes a stored copy. Nothing was posted or joined.

**Result:** the best new lead is @firstcertificatebcn, because it is alive and its followers have exactly this exam. No source gave current B2 First candidate numbers by country.

| URL | What it showed | Useful |
|---|---|---|
| https://t.me/s/firstcertificatebcn | About 8,230 subscribers, English, daily quizzes, posts mention 2027. Settled posts: about 570 to 830 views, 210 to 295 voters. Older posts had 1.84K to 2.57K views. Only its own links | Yes, first move |
| https://getb2first.com/about/ and /contact | Run by Marcel Solé and Matthew Fisher, who sell a B2 First course. Contact form, no email shown | Yes |
| https://t.me/s/eltresources | 3.64K subscribers, English teachers; recommends tools, sells materials priced in UZS, takes ads (copy of 2026-10-10) | Maybe |
| https://t.me/s/aee_edu and its telemetr.io page | 4,336 subscribers, last post 2026-12-31, mostly C1 and C2 | No, level too high |
| https://aptisbot.es/en/cambridge/ | Competitor: Telegram bot for B2 First and C1 with AI feedback | Yes, competitor |
| https://www.helpforenglish.cz/forum | General section 3 hours old, exam section 11 months, teachers' section about a year | Maybe |
| https://www.e-ang.pl/forum/ | Exam section silent since May 2023 | No |
| https://discord.com/invite/maturalni-com-917756511277699152 | 94,754 members, Polish school exams; rules not visible | Later |
| https://discord.com/invite/EuKqkyygCr | "Tu Matura", about 95 members (copy of 2026-12-26) | No |
| https://discord.com/servers/english-363985050578190336 | 1,054,459 members; names IELTS and TOEFL, not Cambridge (October 2026 copy) | No |
| https://ogarnijangielski.pl/matura-rozszerzona | Polish extended English: 184,653 takers in 2025, includes key word transformations, next on 2027-05-07 | Yes, later segment |
| https://aptisacademia.com/blog/b2-obligatorio-universidad-certificado | Spain: B2 required by some universities, no national law, many accepted exams | Yes |
| https://www.vlec.es/blog/primer-millon-examenes-first-espana/ | About one million First certificates in Spain from 1975 to 2017 | Partly, old |
| https://www.tes.com/author-academy/growing-your-tes-shop/resource-file-types-and-including-external-links-faqs | Links in resources may not promote commercial or personal gain | No |
| https://www.producthunt.com/products/cambridge-b2-tests-2026/launches | A B2 First practice app, launched 2026-01-04, 6 points | No |
| https://kseacademy.com/en/cambridge/b2-first-fce/use-of-english/part-4/ | Luis Porras Wadley's site, own exercises and book, contact form | Maybe, competitor |
| https://eslmaterials.org/blog/cambridge-english-reddit-exam/ | Names time pressure as the main Use of English complaint | Partly |
| disboard.org, gradestatistics.cambridgeenglish.org | Could not be read | Blocked |

Seen in search results only: Forocoches threads on failing the First, itch.io language-game tags, Wordwall's community page.

## 8. Small B2 First teachers to write to, 2027-01-02

Read through WebFetch, some as stored copies. Nobody was contacted. No page showed follower numbers except the Telegram channel in section 7.

| Who and URL | What it showed | Verdict |
|---|---|---|
| Gabriela Froes, https://gabrielafroeselt.substack.com/p/how-my-cambridge-preparation-classes | 2026-12-02: B2 First group from 26 January; weekly newsletter for teachers; email on gabrielafroes.com | Write, 2nd |
| Rocío Denti, https://www.myenglishspotclasses.com/blog | Posts up to 2026-12-23, Part 4 tips on 2026-11-16; email | Write, 3rd |
| John Hayward, https://breakoutenglish.com/ | Free and paid B2 First materials, modified 2026-12-14; email | Write |
| Gaby Todorova, https://englishonmylist.com/contact/ | B2 First site, modified 2026-11-12, says it replies in 24 to 48 hours; email | Write |
| Rory, https://studentlanguages.com/b2-first/ | Newest article 2026-01-12, free newsletter, paid memberships; email | Write |
| Eva Oros, https://www.evaoros.cz/blog-anglictina/ | Czech, FCE lessons, own grammar game, newest post 2026-02-10; email | Write |
| Agata Pruszyńska, https://blog-eangielski.pl/ | Polish, B2 First series in March 2026, newest post seen 2026-06-10; form | Write |
| Broňa Sobotka, https://brona.cz/ | Czech, newsletter every two weeks, FCE tips updated 2025-06-19; no email readable | Reserve |
| Robert Islam, https://brtschool.co.uk/b2-first-reading-use-of-english-test-1-part-4/ | School in Rome, page modified 2026-11-17; email | Reserve, Italy |
| Andrea Toušová, https://andreatousova.cz/ | Czech, active, FCE workshops early 2026, now mostly speaking | Reserve |
| Christine, https://examprepenglish.com/cambridge-b2/ | Spain, group courses; WhatsApp and form | Reserve |
| Alex Case, https://tefltastic.com/ | Large teacher worksheet site, Part 4 page modified 2026-06-30; no contact found | Reserve |
| Jamie Gajewski, https://www.eslteacher365.com/10-tips-teaching-cambridgefce/ | Recommends tools to FCE teachers; now mostly about teaching careers; email | Reserve |
| Kristian's podcast, https://podcasts.apple.com/gb/podcast/cambridge-english-b2-exam-training/id1819551736 | Last episode listed 2025-12-07, "no grammar drills" | Skip |
| Maya Soto's podcast, https://open.spotify.com/show/5g8wWVviTTjTw8OKIu7mJA | No dates or contact shown | Skip |
| Inglés Para Perezosos, https://www.inglesparaperezosos.com/useofenglisgbloom/ | Sells its own Use of English workbook | Skip, competes |
| Ready4Cambridge, https://ready4cambridge.com/cambridge-b2-first-grammar-practice/ | Courses paused, no contact | Skip |
| https://backlinko.com/email-outreach-study | 2019, 12 million outreach emails: 8.5% answered, one follow-up adds 65.8% | Yes, for expectations |

YouTube pages could not be read (rate limit), so YouTube teachers are still unchecked.
