# Documentation Verification

Checked on 24 December 2026, on the local computer, with the site at `http://localhost:5050`.

## 1. Verified information

- Architecture, packages, endpoints and business rules were read from the source code. See `Documentation-Evidence.md`.
- Tables, columns, keys, constraints and indexes were read from the live local database.
- The main customer, shop, coordinator and administrator tasks were completed on the running site with demo accounts.
- All 81 entries in the contents and lists were compared with the final PDF pages: no difference was found.
- The main report has 30 pages, 23 figures, 6 numbered tables and 22 references. The longer version, with 62 pages, 68 figures and 18 tables, is in `Extended-Version`. The full data dictionary (60 tables) and additional API endpoints are in `Database-and-API-Reference.md`. Every page was viewed after rendering.
- Three screenshots (`10-shop`, `26-booking-price-offer`, `33-gift-finder-results`) had cream or pink backgrounds. They were changed to white in the images at the student's request. The website was not changed.
- The report text was searched for keys, personal email addresses and content from the reference document: none was found.

## 2. Executed tests

| Test | Result |
|---|---|
| Solution build | Passed, 0 errors and 3 warnings |
| Node tests | 261 of 261 passed |
| C# checks | 818 passed in 22 completed runs |
| `ai-phase4-tests` HTTP mode | **Failed** after 5 passed checks. The test uses an old page address and receives HTTP 302 |
| Test cases in the report | 39: 28 Passed, 5 Failed, 4 Not executed, 2 Blocked |

Three AI runs (phase 1, phase 2 scenario 1, and the live gift finder run) failed the first time because this computer's environment variables selected Gemini. They passed after `Ai__Provider=Ollama` and `Ai__Model=gemma3:4b` were set for the test process only.

**Failed:** TC-33 Arabic labels, TC-34 coordinator link, TC-35 dashboard counters, TC-36 AI HTTP mode, TC-39 provider verification page.
**Not executed:** TC-08 passkey, TC-24 due reminder, TC-29 Store Copilot generation, TC-38 3D fallback.
**Blocked:** TC-07 real email (no SMTP), TC-15 card payment (no Stripe keys).
**Also not executed:** `ai-customer-tests`, AI phase 2 scenarios 02–09 and 11, live and capability modes, load, cross-browser, full accessibility and external security tests.

## 3. Missing information

- No formal user feedback was collected. The report says this in one line.
- The exact start date is not recorded. The first evidence is the migration of 21 November 2026.
- No academy logo was added, as requested. The Élora wordmark from the site is used.

## 4. Claims that could not be verified

- Similar systems were studied through public articles and store pages. The Floward and Etsy official sites could not be read automatically, so the table says "Not stated" where the sources are silent.
- AI times and 3D frame times are single measurements on one computer.
- Gemini, Stripe and SMTP are described from code only.

## 5. Missing screenshots

None of the pages in the report needed a placeholder. There is no screenshot of a Stripe payment or a real email, because these services are not configured.

## 6. Known limitations

See Section 5.4 of the report (5.5 in the extended version). The most visible ones are the zero counters on the dashboards, the "View coordinator" link, some English labels in Arabic mode, and slow 3D scenes on the Intel graphics chip (about 21 frames per second in the heaviest measured scene). The 3D models are made by code and are not GLB files.

## 7. Items to confirm

1. The English spelling of the student's name: **Roaa Basel Ahmad Ajlouni**.
2. The spelling of the trainers' names: **Batool Aldalki** and **Anfal Dherat**.
3. The dates in Section 6.2 (6.3 in the extended version). They come from project evidence, not from the reference document.
4. Sections 6.3 and 8.3 (6.5 and 8.4 in the extended version) (challenges and lessons learned). They were written from project evidence for the student.
5. GitHub access. The repository link returned "404" to visitors who are not signed in, so it is probably private.

## 8. Data added for testing

- Added to the local `LammaEventBox_Dev` database with approval: three `@elora.test` accounts, three products, one service with working hours, one recipient, one reminder, one order (31 JD) and one booking (150 JD).
- One direct database update set the demo coordinator's own subscription to Active for 30 days, because Stripe is not configured.
- AI tests left some gift recommendation runs in the same database.
- Demo passwords are only in `demo-accounts.local.json`, which Git ignores. They are not in the report.
- No application source code or database structure was changed.
