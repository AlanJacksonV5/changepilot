# Demand research

Initial research: 2026-12-25. Updated: 2026-12-28. This is an ongoing desk-research record, not proof of product-market fit.

## What is actually known

| Evidence | Observation | What it does not prove |
| --- | --- | --- |
| Direct visit to [ScopeClause](https://www.scopeclause.com/) on 2026-12-25 | Its homepage targets fixed-price web and Shopify agencies in the US and UK, compares requests with the SOW, quotes clauses, and creates approval workflows. Its pricing page showed a free pilot and listed Studio at $49/month, Team at $119/month, and Agency at $199/month when visited. | That visitors pay, renew, or that these prices convert. The page may describe an early pilot or change prices. |
| [Dohodnuto.com / Agreed Show HN](https://news.ycombinator.com/item?id=50696856), checked 2026-12-28 | The author described recording a requested change, its difference from the brief, cost, and deadline impact, then sending it for client acceptance or decline with a digital record and an email generator. The public discussion contained the author's announcement and no independent user comment when checked. | Current product traction, revenue, reliability, or user satisfaction. The linked site could not be verified in this pass because the HTTPS connection failed. |
| Search result for [ScopeSlip](https://digital-marahau.itch.io/scopeslip), not directly verified because the host connection failed | The search summary described a browser-based scope-change tool with local data, JSON backup, PDF export, and a free or voluntary-payment model. | Current availability, feature completeness, usage, revenue, or user satisfaction. |
| Search results for ScopePaid and third-party directory copy | Directory material described another change-order product and a subscription offer. A direct DNS request to `scopepaid.app` failed on 2026-12-25. | That the service is currently operating or that the third-party price was accurate. |
| General search results about scope creep and change orders | There is substantial SEO and agency content recommending written scope boundaries, estimates, and approval. | That freelancers want another standalone tool or will pay for this implementation. |

No competitor's traffic, revenue, conversion rate, or user count has been verified. Search rankings and directory listings are distribution signals at most.

## Public anecdotes collected

Eight Hacker News comments were logged in `demand-log.csv` as `public_comment_secondary`:

- A [2024 comment about small freelance changes](https://news.ycombinator.com/item?id=39676653) described estimation, contracting, billing, tax, and revision overhead beyond the quoted work hours.
- A [2026 discussion of fixed-price consulting](https://news.ycombinator.com/item?id=46500935) recommended explicit scope, schedule, and change-order processes.
- A [2022 security-consulting comment](https://news.ycombinator.com/item?id=32608965) described hourly billing, upfront rates, and change orders when work exceeds the estimate.
- A [contractor's 2022 anecdote](https://news.ycombinator.com/item?id=33847838) described a client requesting a payment-provider replacement, disputing extra labor, and pressuring the contractor after the original payment scope was complete.
- A [2022 comment about small local clients](https://news.ycombinator.com/item?id=29923410) described making extra work and its invoice value visible so unbilled effort would not disappear.
- A [2015 freelance workflow comment](https://news.ycombinator.com/item?id=8941362) described treating milestones as small projects with assessment, estimates, change orders, and client buy-off.
- A [2014 web-development comment](https://news.ycombinator.com/item?id=8617171) described using a high hourly rate as a buffer for unrequested compatibility work and fearing that itemized charges would make the client feel nickel-and-dimed.
- A [2026 fixed-fee contractor comment](https://news.ycombinator.com/item?id=48830015) described billing a minimum half-hour for small tweaks and building a free calculator for unbilled change-order profit drag.

These are self-selected, mostly software-related public comments. They show possible workflow context and existing behavior, but not recent representative incidents, tool satisfaction, switching costs, or willingness to pay. They must not be counted as customer interviews.

The observed alternatives now split into at least five groups: absorbing small extras behind a higher rate, minimum-billing increments, invoice line items, formal change-order/PO processes, and free calculators or templates. Outreach should identify which alternative a participant already uses before presenting ChangePilot. A person with a working minimum-billing rule or invoice process may not need another standalone document tool.

### Public collection rules

Publicly visible does not mean unrestricted collection or consent to contact. Review each site's current terms, API rules, robots requirements, copyright rules, and applicable privacy laws before collection; this is an operating rule, not legal advice.

| Source | Acceptable small-scale approach | Boundary |
| --- | --- | --- |
| Hacker News | Public search and item APIs, followed by manual review of the full comment and context. | Do not store usernames or contact details in the public demand log, manipulate discussions, or use comments as interview consent. |
| Reddit | Official API or manually reviewed public threads where current terms permit. | No bulk scraping, mass chats, vote manipulation, or promotion that violates subreddit rules. |
| Indie Hackers, Product Hunt, and niche forums | Manual reading of public discussions and rule-compliant participation. | Do not bypass access controls, copy member directories, or post identical promotional messages. |
| Freelance marketplaces | Public job-post wording for problem research only where the marketplace terms allow it. | No bidder scraping, purchased contact data, or off-platform solicitation that violates marketplace rules. |
| G2, Capterra, app stores, and competitor communities | Manually selected public reviews or official feeds to identify recurring workflow complaints. | No bulk review scraping, reviewer re-identification, or treating competitor reviews as demand for ChangePilot. |
| LinkedIn, Facebook, Discord, Slack, and private groups | Only with required group/admin permission and a lawful, permitted collection method. | No member export, unsolicited bulk direct messages, or collection of private messages and client data. |

Useful search phrases include `"change order" client`, `"scope creep" freelancer`, `"extra work" invoice client`, and `"out of scope" agency`. Prefer a specific first-person incident with a date, requested change, workaround, time or fee consequence, and approval outcome. Search-result summaries and vendor blog posts are leads for verification, not user evidence.

Store only the public URL, approximate date, segment, a short quote, the observed workflow, and limitations. Do not record names, usernames, email addresses, private client identities, or confidential SOW text. A public comment is `public_post_not_contacted`, not an interview or permission to email. Any later outreach must be individually relevant, permitted by the platform and applicable law, limited to one follow-up, and stopped immediately on opt-out. Never buy contact lists or send identical bulk messages.

## Problem hypothesis

Freelancers and small studios may lose billable work or absorb delays when clients make extra requests in chat. They may need a faster way to calculate the fee and timeline impact, put the change in writing, and obtain approval.

ChangePilot's proposed differentiators are a lightweight multi-project workspace, linked hours and calendar-day delays, a copyable client message, request status tracking, and browser-local data. These are product choices, not verified buying reasons.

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
