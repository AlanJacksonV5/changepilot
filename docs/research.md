# Demand research

Initial research: 2026-12-25. Updated: 2026-12-28. This is an ongoing desk-research record, not proof of product-market fit.

## What is actually known

| Evidence | Observation | What it does not prove |
| --- | --- | --- |
| Direct visit to [ScopeClause](https://www.scopeclause.com/) on 2026-12-25 | Its homepage targets fixed-price web and Shopify agencies in the US and UK, compares requests with the SOW, quotes clauses, and creates approval workflows. Its pricing page showed a free pilot and listed Studio at $49/month, Team at $119/month, and Agency at $199/month when visited. | That visitors pay, renew, or that these prices convert. The page may describe an early pilot or change prices. |
| [Dohodnuto.com / Agreed](https://dohodnuto.com/en/) and its [Show HN discussion](https://news.ycombinator.com/item?id=50696856), checked 2026-12-28 | The accessible product combined change scope, price and deadline updates, a private client link, email-verified approval, version history, PDF export, and a free no-account email generator. Displayed offers were first approval free, a EUR 9 credit pack for five approvals, and Solo Pro at EUR 13/month after a 14-day trial. The HN discussion contained the author's announcement and no independent user comment when checked. | Current traction, revenue, reliability, approval enforceability, or user satisfaction. Its prices and features do not prove paid conversion. They do show that document/email generation and hosted approval are already available from a direct competitor. |
| [Ratisfy approval-clause generator](https://ratisfy.com/tools/approval-clause-generator), checked 2026-12-28 | The accessible free tool generated written sign-off, silent-approval, revision-round, and change-order clauses in the browser without sign-up. Its [Show HN post](https://news.ycombinator.com/item?id=50729135) had one point and zero comments when checked. | Usage, contract enforceability, legal review quality, or demand for a separate estimation tool. It does show that contract language and templates are available for free. |
| [ChangeGate](https://changegate.us.ci/), checked 2026-12-28 | The site targeted field-service contractors with mobile approval, WhatsApp/SMS links, photo/PDF attachments, schedule impact, and a SHA-256-based approval record. Annual pricing showed Starter at `$23/month` (`$276/year`), Pro at `$47/month` (`$564/year`), and Team at `$79/month` (`$948/year`), with `$29`, `$59`, and `$99` shown as monthly alternatives. Its [Show HN post](https://news.ycombinator.com/item?id=50982212) had one point and zero comments when checked. | Actual subscribers, paid conversion, retention, or relevance to freelance designers/developers. It is an adjacent market and not evidence that ChangePilot should add the same approval or tamper-evident audit features. |
| Search result for [ScopeSlip](https://digital-marahau.itch.io/scopeslip), not directly verified because the host connection failed | The search summary described a browser-based scope-change tool with local data, JSON backup, PDF export, and a free or voluntary-payment model. | Current availability, feature completeness, usage, revenue, or user satisfaction. |
| Search results for ScopePaid and third-party directory copy | Directory material described another change-order product and a subscription offer. A direct DNS request to `scopepaid.app` failed on 2026-12-25. | That the service is currently operating or that the third-party price was accurate. |
| General search results about scope creep and change orders | There is substantial SEO and agency content recommending written scope boundaries, estimates, and approval. | That freelancers want another standalone tool or will pay for this implementation. |

No competitor's traffic, revenue, conversion rate, or user count has been verified. Search rankings and directory listings are distribution signals at most.

The direct-competitor check weakens any claim that generating a change-order PDF or client message is unique. The remaining product hypotheses to test are whether a no-account, browser-local, multi-request estimate workflow is materially faster and whether a one-time license is preferable to approval credits or a subscription. These are hypotheses, not verified buying reasons; do not add hosted approvals merely to match the competitor.

## Public anecdotes collected

Eight Hacker News comments and three Stack Exchange questions were logged in `demand-log.csv`. HN records use `public_comment_secondary`; SE records use `public_forum_secondary`:

- A [2024 comment about small freelance changes](https://news.ycombinator.com/item?id=39676653) described estimation, contracting, billing, tax, and revision overhead beyond the quoted work hours.
- A [2026 discussion of fixed-price consulting](https://news.ycombinator.com/item?id=46500935) recommended explicit scope, schedule, and change-order processes.
- A [2022 security-consulting comment](https://news.ycombinator.com/item?id=32608965) described hourly billing, upfront rates, and change orders when work exceeds the estimate.
- A [contractor's 2022 anecdote](https://news.ycombinator.com/item?id=33847838) described a client requesting a payment-provider replacement, disputing extra labor, and pressuring the contractor after the original payment scope was complete.
- A [2022 comment about small local clients](https://news.ycombinator.com/item?id=29923410) described making extra work and its invoice value visible so unbilled effort would not disappear.
- A [2015 freelance workflow comment](https://news.ycombinator.com/item?id=8941362) described treating milestones as small projects with assessment, estimates, change orders, and client buy-off.
- A [2014 web-development comment](https://news.ycombinator.com/item?id=8617171) described using a high hourly rate as a buffer for unrequested compatibility work and fearing that itemized charges would make the client feel nickel-and-dimed.
- A [2026 fixed-fee contractor comment](https://news.ycombinator.com/item?id=48830015) described billing a minimum half-hour for small tweaks and building a free calculator for unbilled change-order profit drag.

The Stack Exchange records add three older, specific incidents:

- A [2014 fixed-price web-app dispute](https://freelancing.stackexchange.com/questions/2576/customer-and-i-have-different-opinions-about-scope) over a new feature, unclear requirements, and the client offering half price.
- A [2014 software project conflict](https://freelancing.stackexchange.com/questions/1354/did-i-deal-with-a-client-squeezing-extra-work-properly) in which added features, delayed milestone payment, and extra-hour billing led to a possible client exit.
- A [2015 fixed-price design revision loop](https://freelancing.stackexchange.com/questions/3367/how-to-deal-with-client-who-makes-constant-changes-to-work) involving repeated iterations and reported unpaid weekend and evening work.

These are self-selected public posts, mostly old and software-related. They show possible workflow context and existing behavior, but not recent representative incidents, tool satisfaction, switching costs, or willingness to pay. They must not be counted as customer interviews. No usernames were copied into the demand log.

On 2026-12-28, additional HN Algolia searches covering the prior 30 days and queries for `"scope creep"`, `"change order" client`, `"extra work" client`, and `"out of scope" client` found no strong new first-person freelancer incident that passed manual relevance review. A Stack Exchange `scope creep` search found no stronger recent freelancing question; the added posts were retained specifically because they describe concrete incidents, not because they indicate current demand.

A later recheck expanded HN Algolia searches to 2025-2026 and reviewed the full text or relevant comment branches of recent discussions about freelancing, pricing, fixed-price work, and scope creep. It also reviewed all 19 questions returned by the freelancing Stack Exchange questions API since 2025-01-01. None provided a sufficiently specific new scope-change incident with a current workaround and measurable consequence to justify individualized outreach. Recent results were mostly AI-tool scope, internal software maintenance, general pricing/client-acquisition questions, or unrelated payment disputes. Reddit's public JSON endpoint could not be reached from this environment, so no Reddit conclusion was drawn. This negative search result does not mean the problem is absent; it means this pass did not verify a new target.

A targeted same-day recheck used HN Algolia queries for `"change order"`, `"scope creep"`, `"out of scope"`, `"extra work"`, and `"unpaid revisions"` over the prior 30 days. The queries returned 112 unique comments; seven contained client/freelance/billing-related terms. Manual review found no independent new freelancer incident that met the outreach bar. The only directly relevant first-person item was the author's existing Dohodnuto launch comment, already recorded as competitor context. The Stack Exchange API returned only five freelancing questions since 2025-12-28, none about a specific scope-change or unpaid-extra-work incident. These are limited negative search results, not evidence that demand is absent.

The observed alternatives now include absorbing small extras behind a higher rate, minimum-billing increments, invoice line items, formal change-order/PO processes, free calculators or templates, free contract-clause generators, and dedicated client-approval/audit workflows. Outreach should identify which alternative a participant already uses before presenting ChangePilot. A person with a working minimum-billing rule or invoice process may not need another standalone document tool, and a free clause generator may be enough if contract language is the main gap.

### Public collection rules

Publicly visible does not mean unrestricted collection or consent to contact. Review each site's current terms, API rules, robots requirements, copyright rules, and applicable privacy laws before collection; this is an operating rule, not legal advice.

| Source | Acceptable small-scale approach | Boundary |
| --- | --- | --- |
| Hacker News | Public search and item APIs, followed by manual review of the full comment and context. | Do not store usernames or contact details in the public demand log, manipulate discussions, or use comments as interview consent. |
| Stack Exchange | Public question and answer APIs, followed by review of the full question and relevant answers. | Do not copy usernames into the demand log, contact users outside permitted channels, revive old posts with promotion, or treat an answer as validation of ChangePilot. |
| Reddit | Official API or manually reviewed public threads where current terms permit. | No bulk scraping, mass chats, vote manipulation, or promotion that violates subreddit rules. |
| Indie Hackers, Product Hunt, and niche forums | Manual reading of public discussions and rule-compliant participation. | Do not bypass access controls, copy member directories, or post identical promotional messages. |
| Freelance marketplaces | Public job-post wording for problem research only where the marketplace terms allow it. | No bidder scraping, purchased contact data, or off-platform solicitation that violates marketplace rules. |
| G2, Capterra, app stores, and competitor communities | Manually selected public reviews or official feeds to identify recurring workflow complaints. | No bulk review scraping, reviewer re-identification, or treating competitor reviews as demand for ChangePilot. |
| LinkedIn, Facebook, Discord, Slack, and private groups | Only with required group/admin permission and a lawful, permitted collection method. | No member export, unsolicited bulk direct messages, or collection of private messages and client data. |

Useful search phrases include `"change order" client`, `"scope creep" freelancer`, `"extra work" invoice client`, and `"out of scope" agency`. Prefer a specific first-person incident with a date, requested change, workaround, time or fee consequence, and approval outcome. Search-result summaries and vendor blog posts are leads for verification, not user evidence.

Store only the public URL, approximate date, segment, a short quote, the observed workflow, and limitations. Do not record names, usernames, email addresses, private client identities, or confidential SOW text. A public comment is `public_post_not_contacted`, not an interview or permission to email. Any later outreach must be individually relevant, permitted by the platform and applicable law, limited to one follow-up, and stopped immediately on opt-out. Never buy contact lists or send identical bulk messages.

## Problem hypothesis

Freelancers and small studios may lose billable work or absorb delays when clients make extra requests in chat. They may need a faster way to calculate the fee and timeline impact, put the change in writing, and obtain approval.

ChangePilot's proposed differentiators are a lightweight multi-project workspace, linked hours and calendar-day delays, a copyable client message, request status tracking, and browser-local data. These are product choices, not verified buying reasons, and the competitor check above shows that several adjacent capabilities are already available elsewhere.

## Riskiest assumptions

1. The target user already experiences enough pain to change their current chat, spreadsheet, Notion, document, or invoicing workflow.
2. A generated change order materially improves payment, approval, or scope control.
3. Individual freelancers will pay directly rather than use free templates or existing invoicing software.
4. Browser-local storage and JSON backup are acceptable for the target segment.
5. A one-time price is preferable to a subscription and can support ongoing support and distribution.
6. The name ChangePilot is legally and commercially available in the relevant markets.

## Evidence standards

- Record direct user statements separately from community summaries and our interpretation.
- Prefer recent, specific incidents: the request, what was quoted, how long it took, what was lost, and what tool was used.
- Ask about money and behavior already spent, not whether the idea is "interesting".
- Treat pilot-form impact ranges, current software spend, and past payment answers as self-reported screening data, not independently verified losses, spend, or purchase intent.
- Do not count compliments, upvotes, email signups, or feature requests as revenue validation.
- Treat five interviews as qualitative signal only, not a representative market estimate.
- Never store private client messages, real names, email addresses, or confidential SOW text in this public repository. Pseudonymize notes and keep consent/private contact records elsewhere.

Current direct interviews: **0**. Current paid pilot customers: **0**. Verified revenue: **0**.

## Next research actions

1. Recruit 10-15 freelancers or small-studio owners who handle client requests and fixed-price projects.
2. Complete at least five problem interviews before adding more features.
3. Ask each participant to share a sanitized recent change-order example or complete a task with their own typical workflow.
4. Offer a guarded pilot to three users only after the problem interview and usability test.
5. Test one pricing offer at a time and record checkout starts, completed payments, refunds, and activation failures.
6. Review support requests and abandoned upgrade/license flows weekly.
