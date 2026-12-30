# Paid validation sprint

Started: 2026-12-25. This is a four-week experiment for ChangePilot, not a claim that demand has been validated.

## Objective

Answer two questions with observed behavior:

1. Do a specific group of freelancers use ChangePilot for a real scope-change workflow?
2. Does at least one concrete offer produce completed payments without misleading scarcity or pressure?

The initial segment is independent web designers/developers and studios of one to four people who handle fixed-price or partially fixed-price client projects.

## Flow

1. A targeted post, community answer, or personalized message links to `/pilot.html` with UTM source/medium/campaign parameters.
2. The visitor tries the interactive demo without creating an account.
3. Feedback goes through the configured GitHub issue or feedback destination. Pilot applications can use the structured public GitHub form, a configured private form, or email; the latter two are optional and are shown alongside GitHub rather than replacing it automatically.
4. The operator reviews the recent-incident answer and schedules a 20-minute interview.
5. The participant tests with a sanitized real project and, where possible, sends the resulting document to a real client.
6. After provider approval, product configuration, and tested server-side fulfillment are complete, the operator offers the displayed one-time founding price through real checkout. Until then, the pilot CTA collects applications only; no payment is collected by the application form.
7. After purchase, the operator checks entitlement delivery, webhook failures, refund risk, support burden, and whether the user creates or sends another change order.
8. Weekly aggregate metrics determine whether to continue, narrow the segment, change the offer, or stop.

## Campaign links

Use the deployed base URL and replace the source for each placement:

```text
https://alanjacksonv5.github.io/changepilot/pilot.html?utm_source=hackernews&utm_medium=community&utm_campaign=pilot_2026_12
https://alanjacksonv5.github.io/changepilot/pilot.html?utm_source=reddit&utm_medium=community&utm_campaign=pilot_2026_12
https://alanjacksonv5.github.io/changepilot/pilot.html?utm_source=linkedin&utm_medium=outreach&utm_campaign=pilot_2026_12
https://alanjacksonv5.github.io/changepilot/pilot.html?utm_source=email&utm_medium=outreach&utm_campaign=pilot_2026_12
```

Do not buy a large ad campaign before the page-to-demo and demo-to-pilot flow works. If a small ad test is later approved, use a fixed experiment budget and one segment, and do not count ad clicks as demand proof.

The pilot CTA forwards valid UTM source, medium, and campaign values into the GitHub issue's optional `source` field and appends them to private-form URLs. Email applications include the same values in the message body. Template-page CTAs preserve an inbound campaign and otherwise use the existing `template / seo` attribution. The app paywall and feedback links also preserve an inbound campaign, falling back to `app / paywall / paid_pilot` only when no valid source exists. Application click events retain the UTM source and add a `channel` value of `github`, `form`, or `email`. This is self-reported application attribution and aggregate click data, not a count of unique visitors, completed submissions, or verified sessions.

## Qualitative gates

These are practical decision thresholds for a small qualitative sprint, not statistically significant market estimates.

- Problem signal: at least five of ten interviewed people describe a specific recent request and its time, fee, approval, or schedule consequence.
- Usability signal: at least three of five observed users complete the main flow without instructions and do not encounter a data-loss concern.
- Real-use signal: at least three participants test with a sanitized real project; sending to a client is stronger evidence than editing the example.
- Payment signal: multiple unrelated customers complete checkout at the same offer. One purchase is anecdotal.
- Retention signal: purchasers create or send a second change order without a reminder.

Do not proceed to integrations, mobile apps, or accounts unless repeated real use identifies a specific blocking requirement.

## Weekly metrics

Record aggregate values in `docs/pilot-metrics.csv`. GitHub issues provide only GitHub application counts; private-form submissions and monitored emails must be counted separately and deduplicated where possible. Traffic and click events require a configured privacy-friendly analytics service. If analytics is unavailable, mark traffic and clicks as unknown instead of inventing them.

| Stage | Evidence |
| --- | --- |
| Reach | UTM-identified sessions or referrer data |
| Demo | `pilot_demo_clicked`, `project_created`, or direct app usage |
| Feedback | Feedback issues and support messages |
| Pilot application | Completed `pilot-interest` issues, private-form submissions, or qualifying emails, counted by channel |
| Real project test | Interview notes and participant-confirmed test |
| Checkout intent | `pilot_checkout_clicked` or checkout-provider sessions |
| Payment | Paid orders from the selected provider and reconciled entitlement records, not clicks or verbal intent |
| Value | Repeat change orders, lower handling time, or faster written approval |
| Risk | Refunds, activation failures, lost backups, privacy complaints |

## Channel cadence

- Week 1: five interviews, three usability tests, and one rule-compliant feedback post in a relevant community.
- Week 2: personalized outreach to a small number of specifically relevant freelancers; follow up once and respect opt-outs.
- Week 3: offer guided real-project tests and publish one concrete workflow example with fictional data.
- Week 4: review paid conversion, objections, refunds, and repeat use; decide the next experiment.

Every community has its own promotion rules. Do not use vote rings, fake testimonials, scraped email lists, identical cross-posts, or unsolicited direct messages.

## Execution log

| Date | Item | Verified state |
| --- | --- | --- |
| 2026-12-25 | Demo, pilot page, issue forms, metrics template, Pages workflow | Implemented and included in the public release. |
| 2026-12-25 | GitHub repository and Pages | Public repository created at `AlanJacksonV5/changepilot`; Actions deployment succeeded and production browser checks passed. |
| 2026-12-25 | Release | `v0.1.0` published at https://github.com/AlanJacksonV5/changepilot/releases/tag/v0.1.0 |
| 2026-12-25 | SEO acquisition page | Published https://alanjacksonv5.github.io/changepilot/template.html with a copyable/downloadable template, six FAQs, app and pilot paths, and UTM-tagged app links. Production returned HTTP 200; browser checks found no page errors or horizontal overflow at 1440 px and 390 px. |
| 2026-12-25 | Template funnel production check | Verified the deployed assets from commit `ea3aae3`; both app and pilot CTAs retain `utm_source=template`. At 390 px the document width matched the viewport, all six FAQs were present, and no browser page errors occurred. |
| 2026-12-25 | Search crawl notification | IndexNow accepted the sitemap's three URLs with HTTP 200 through `npm run seo:indexnow`; the hosted key file previously returned HTTP 200 with matching content. This verifies submission only, not indexing, ranking, traffic, or demand. |
| 2026-12-25 | Demand inbox check | GitHub Issues API returned zero issues across all states. There are therefore no verified pilot applications, feedback issues, or customer interviews in that channel at this check. |
| 2026-12-25 | Payments and private lead endpoint | Not configured; no order or private submission can be claimed. |
| 2026-12-25 | Production deployment for commit `fe2d98c` | GitHub Pages Actions run `51753599910` completed successfully. This verifies deployment only, not demand or payments. |
| 2026-12-25 | Payment provider review | Lemon Squeezy is closed to new sign-ups and ends transaction processing on 2027-03-31. Stripe Managed Payments and Paddle require entity, geography, product, payout, and account review; no provider has been approved or connected for this project. See `payments.md`. |
| 2026-12-25 | Public demand collection expansion | Retrieved full Hacker News comments through the official Algolia item API and added HN-004 through HN-006 with source URLs and limitations. These are desk-research evidence only; interviews, real pilot projects, paid orders, and revenue remain zero. |
| 2026-12-28 | Demand and competitor update | Verified and added HN-007 and HN-008. Reviewed the Dohodnuto.com Show HN announcement; it had one author comment and no independent user feedback in the checked discussion. No usage, revenue, or willingness-to-pay conclusion was drawn. |
| 2026-12-28 | Funnel inbox recheck | GitHub Issues API returned zero issues across all states. Verified applications, interviews, real pilot projects, and paid orders through this channel remain zero. |
| 2026-12-28 | Distribution execution queue | Added `outreach-queue.csv` and thread-first response drafts. No post, direct message, email, submission, or ad purchase was made in this pass. |
| 2026-12-28 | Attribution and automated verification | Added UTM propagation through template CTAs and pilot issue-source prefill. `npm test` passed 25 tests, `npm run typecheck` and `npm run build` passed, and all 8 Playwright E2E tests passed. |
| 2026-12-28 | Repository traffic and production availability | GitHub traffic API reported zero repository views and unique visitors for the prior 14 days; this excludes Pages product traffic and is not a funnel result. Pages, pilot, and template URLs all returned HTTP 200 before this attribution release was deployed. |
| 2026-12-28 | Attribution release deployment and production verification | Remote commit `05d9bccc2508c023fd5b3a2277fbfaa9bcec39c3` deployed successfully in Pages Actions run `52213843086`. Production checks confirmed HTTP 200 for the app, pilot, and template; Playwright confirmed UTM propagation and issue-source prefill on both pilot CTAs and all tested template CTAs, with no page errors. |
| 2026-12-28 | Additional demand and competitor research | Reviewed HN results from the prior 30 days and Stack Exchange's public freelancing questions. Added SE-001 through SE-003 as old, self-reported incidents. No new recent incident strong enough for outreach was verified. Also verified Ratisfy's free contract-clause generator and ChangeGate's contractor approval workflow and displayed pricing; neither HN launch discussion had independent comments. These records are not interviews, product tests, traction, or willingness-to-pay evidence. |
| 2026-12-28 | Weekly funnel record and inbox recheck | Added the week-starting 2026-12-28 metrics row. GitHub Issues API again returned zero issues across all states: feedback, pilot applications, and verified real-project tests through that channel remain zero; checkout, paid orders, refunds, and revenue remain zero. Product sessions and demo clicks are unknown until analytics is configured. |
| 2026-12-28 | Competitor verification and attribution continuity | Verified Dohodnuto's live approval workflow and displayed EUR 9 / EUR 13 per month offers; no traction or revenue was inferred. Fixed app paywall and feedback links so they retain the original UTM campaign instead of overwriting it with `app`, and fixed the brand link to stay under the GitHub Pages base. `npm test` passed 25 tests, `npm run typecheck` and `npm run build` passed, and all 9 Playwright E2E tests passed. Remote commit `25a2d199c87b21a35f4e6cb7376c5bb2c3f452d8` deployed successfully in Pages Actions run `52216893229`; production Playwright confirmed campaign preservation and subpath home navigation with no page errors. |
| 2026-12-28 | Extended functional acceptance | In Chrome/Playwright, all 25 unit tests, 9 E2E tests, typecheck, and production build passed. A separate 15-step workflow passed against both local and production: project create/edit/delete and required-field validation; request create/edit, exclusion, select-all, bulk approval, and recalculation; EUR totals and calendar-day dates; reload persistence; client message wording; real backup download and re-import; corrupt-backup rejection; free-project paywall; print invocation and valid PDF output; empty workspace/load example; and production free-term locking/branding. Production pilot/template checks also passed for 390 px layout, clipboard, text download, navigation, and attribution, with no page errors. Development-only Pro preview unlocked custom terms and removed branding. Not verified: real checkout, webhooks, license delivery/recovery, refunds/revocation/reconciliation, cross-device sync, Safari/Firefox/system print dialogs, email deliverability, legal enforceability, or acceptance by a real client. No external submission or payment was made. |
| 2026-12-28 | Repeat production verification and demand recheck | Re-ran 25 unit tests, typecheck, production build, and 9 Playwright E2E tests successfully. The production deep-check then passed all 15 steps with no page JavaScript errors. One earlier production run stopped at the second context's `page.goto` after 13 passes because the default 30-second navigation timeout expired; three direct HTTP requests subsequently returned 200 in 2.5-5.2 seconds, and the full check passed after the test-only navigation timeout was increased to 60 seconds. This was recorded as network/load variability, not a reproduced application defect. GitHub Issues API still returned zero issues across all states. Expanded HN and Stack Exchange research found no new specific recent outreach target; no post, message, interview, pilot, order, or revenue was added. |
| 2026-12-28 | Accessibility, keyboard, responsive, and storage-failure hardening | Added `@axe-core/playwright` checks for the app, pilot, and template at 390 px and 1440 px; no serious or critical WCAG A/AA violations were reported by the automated scan. Added Chromium checks for dialog initial focus, focus trapping, Escape dismissal and focus restoration; closed mobile navigation `inert` state, opening focus, Escape dismissal and focus restoration; blocked/unavailable and full storage handling; and page-level overflow at 390, 768, 1280, and 1440 px on all three pages. Storage read/write exceptions no longer crash the workspace, and failed saves show a JSON-backup warning. Verification passed 25 unit tests, typecheck, production build, all 21 Playwright E2E tests, and `npm audit` with zero high or critical vulnerabilities using the official npm registry. These checks do not prove full WCAG compliance, manual screen-reader usability, cross-browser parity, or visual acceptance. |
| 2026-12-28 | Accessibility release deployment and production verification | Remote commit `af8518134553eb386efae586ed9d397ed1cfa9cd` exactly matched the local source tree and deployed successfully in Pages Actions run `52248985377`. App, pilot, and template returned HTTP 200. The separate 15-step production workflow passed again, including calculations, persistence, approvals, message generation, real backup download/import, corrupt-backup rejection, free-plan limits, locked production terms, PDF generation, empty state, and required fields. Production browser checks also passed for dialog and mobile-navigation focus behavior, blocked/full storage warning, and absence of page JavaScript errors. GitHub Issues API returned zero issues across all states after deployment; verified applications, interviews, real pilot projects, paid orders, and revenue therefore remain zero. No community post, direct message, email, ad purchase, checkout, or entitlement delivery was performed. |
| 2026-12-28 | Pilot screening and demand-search record | Added optional public pilot-application fields for approximate extra hours/delay/unbilled amount, current monthly client-work software spend, and actual past payment for client-work software. The privacy warning and evidence standard now state that these are optional self-reported screening data, not verified financials or purchase evidence; hypothetical `$19` intent remains separate. The issue form parsed as valid YAML with unique field IDs. Verification passed 25 unit tests, typecheck, production build, 21 Playwright E2E tests, and the official npm registry audit with zero vulnerabilities. A targeted 30-day HN search returned 112 unique comments but no independent qualified outreach target; five recent Stack Exchange questions produced none. No demand-log record, interview, application, or order was added from this negative search. |
| 2026-12-28 | Pilot screening release deployment | Remote commit `30f7a663adac1d2daff7c8e63348bf07613632d8` exactly matched the local source tree and deployed successfully in Pages Actions run `52259037374`. The three production URLs returned HTTP 200, and a production browser smoke check passed sample totals (`$2,375.00`, 25 h, +8 days), client-message generation, the pilot issue-template link, and template loading with zero page JavaScript errors. The default-branch issue template contained all three new field IDs. Anonymous GitHub users are redirected to sign in before the new-issue form renders, so the form was not visually submitted or inspected while logged out; no test issue was created. GitHub Issues API still returned zero issues and pull requests. |
| 2026-12-28 | Account-free pilot application alternatives | Added optional `VITE_PILOT_FORM_URL` and made `VITE_SUPPORT_EMAIL` an additional application channel alongside GitHub, rather than only a fallback when no issue URL exists. The email draft now collects role, project type, recent incident, current workflow, frequency, optional impact and software-spend evidence, price intent, real-test willingness, and attribution. Link construction accepts only HTTPS issue/form URLs and validated email addresses; malformed or unsafe destinations are omitted. Application clicks preserve UTM source and include the selected channel. Privacy documentation now distinguishes public GitHub issues from third-party forms and email. Local verification passed 28 unit tests across 6 files, typecheck, 22 Playwright E2E tests, production build, and the official npm registry audit with zero vulnerabilities. Test form/email values exist only in Playwright configuration; both production values remain blank until the operator supplies a real form and monitored inbox. No application, interview, payment, or revenue was created. |
| 2026-12-28 | Application alternatives release and production verification | Remote commit `fe5b0a25fc97225ecb5258c79556ab5a7484b00c` exactly matched local tree `165f869f88c12dd4681d76eac80be0dba2bc87d6`, and Pages Actions run `52264055188` completed successfully. Production app, pilot, and template returned HTTP 200 in Chromium. The pilot issue link retained the campaign source, test-only form/email destinations were absent from production, demo handoff preserved UTM, and no page JavaScript error occurred. The separate production functional check passed all 15 steps, including calculations, persistence, edits, multi-request selection, bulk approval, messages, backup export/import, corrupt-backup rejection, free-plan limits, locked production terms, PDF output, empty state, and required fields. GitHub Issues API still returned zero issues and pull requests across all states. Verified applications, interviews, real-project tests, paid orders, and revenue remain zero. |
| 2026-12-30 | Repeatable demand evidence pipeline | Added human-reviewed evidence grades and need clusters for all 11 existing records, plus `npm run demand:report` validation and funnel summaries. Added conservative HN Algolia and Stack Exchange public-API collection through `npm run demand:collect`; candidates stay in ignored local JSON files and are never promoted automatically. The first broad HN run produced 24 mostly irrelevant candidates; refined queries produced 13 deduplicated candidates, one possible client-work match, and no qualified recent incident. Stack Exchange returned no questions for the selected one-year queries. No new demand-log row, interview, application, order, or revenue was created. Current totals are 6 specific old public incidents, 4 context-only records, 1 self-promotional record, and zero recent specific incidents, interviews, real-project tests, or paid orders. |
| 2026-12-30 | Full regression before research-workflow release | `npm test` passed 34 tests across 8 files, `npm run typecheck` and `npm run build` passed, `npm run demand:report` validated all 11 records, and the official npm registry audit found zero vulnerabilities. All 22 Playwright E2E tests passed. Production form and support values remain blank; no customer data, payment, application, interview, or revenue was created. |
| 2026-12-30 | Demand workflow release and production verification | Local commit `ddd6aad42bb9bef3d89b4950c5120f199a7cbaa4` and remote commit `1b027fd3ac7199b4b3a9b5be5d651c1bcaa0d987` had identical source tree `d7ee8266478b11c626d5e888fb580d87d66bec2f`. Pages Actions run `52723291601` completed successfully. The app, pilot, and template returned HTTP 200; a production Chromium smoke check passed sample totals, client-message generation, Pilot UTM propagation, template loading, and 390 px overflow checks on all three pages with no page JavaScript errors or test-only application destinations. All 22 Playwright E2E tests were then rerun and passed. GitHub Issues still had no real application; interviews, real-project tests, paid orders, and revenue remain zero. |

Update this table with the exact public URL, post URLs, real interview count, paid orders, and revenue after they are verified.
