# Demand-to-profit operating flow

Status: 2026-12-30. This is an operating system for validating a small software business, not a claim that ChangePilot has product-market fit. Exact future demand and willingness to pay cannot be known from search volume, compliments, or survey intent. They become less uncertain only through observed incidents, real workflow use, completed payments, refunds, and repeat use.

## 1. Define one narrow wedge

Start with one repeated event and one buyer:

- Initial buyer: independent web designers/developers and one-to-four-person studios.
- Repeated event: a client requests work outside the original scope.
- Current alternatives: chat, memory, spreadsheets, invoices, templates, formal change orders, or absorbing the work.
- Proposed job: calculate the fee and schedule effect, put the change in writing, track approval, and reuse it in the invoice or delivery process.
- Initial offer: the existing browser app with a limited free project and a hypothetical one-time founding license.

Do not broaden to agencies, enterprises, contract lifecycle management, e-signature, accounting, or mobile apps until repeated evidence identifies one blocking requirement.

## 2. Collect public leads lawfully

Use a mix of sources rather than relying on one website:

| Source | How to collect | Limit |
| --- | --- | --- |
| Hacker News and Stack Exchange | Official public search APIs through `npm run demand:collect`; manually review the full thread. | No author export, automated posting, vote manipulation, or contact from candidate files. |
| Reddit and niche forums | Manually read current public threads where rules and access permit. | Do not use blocked public JSON, scrapers, mass direct messages, or identical cross-posts. |
| Freelance job posts | Review public problem wording only where marketplace terms allow. | Do not scrape bidder profiles or contact users off-platform against marketplace rules. |
| Competitor reviews and communities | Select specific public reviews or discussions about workflow failures. | A complaint about a competitor is not automatically demand for ChangePilot. |
| Existing users and interviews | Recruit individually from relevant public discussions, networks, and pilot applications. | Obtain consent, minimize notes, honor opt-outs, and keep contact details outside the public repository. |

Run the API collector with conservative defaults:

```powershell
npm run demand:collect -- --since-days=365 --limit=10
npm run demand:collect -- --source=hn --query="\"change order\" client"
```

The command writes unreviewed candidates to ignored files under `artifacts/`. It does not modify the evidence ledger. It intentionally omits author names and contact details. API failures are recorded; never bypass authentication, rate limits, or a platform block.

Weekly research target: review a small number of highly relevant threads and seek quality over volume. A useful lead contains a specific request, role/project type, current workaround, and a time, fee, approval, or schedule consequence. Vendor posts, listicles, generic advice, and search-result summaries are context at most.

## 3. Grade evidence separately from leads

Only a human reviewer can promote a candidate into `docs/demand-log.csv`. Add one matching row to `docs/demand-assessments.csv`.

| Grade | Meaning | Allowed conclusion |
| --- | --- | --- |
| `A_verified_payment` | Reconciled paid order or verified competitor purchase behavior, depending on the recorded field. | Actual payment behavior exists for that offer or alternative. |
| `B_direct_validation` | Completed interview, observed workflow test, or real-project use with consent. | This participant's current behavior and workflow are directly evidenced. |
| `C_specific_public_incident` | First-person specific public incident, but not independently verified or interviewed. | Useful qualitative lead and problem context. |
| `D_context_only` | General advice, broad trend, or workaround practice without a specific incident. | Background only. |
| `D_vendor_or_self_promotion` | Vendor-authored promotion or competitor content. | Not independent demand evidence. |

`recent_specific=yes` requires both recency and a concrete incident. A recent vendor post or a recent generic comment does not qualify. Keep public quotes short and remove real names, usernames, client identities, email addresses, contract text, license keys, and payment details.

Validate and summarize the ledger:

```powershell
npm run demand:report
npm run demand:report -- --json
```

The report counts recent incidents, interviews, real-project tests, and paid orders by need cluster. Missing assessments, duplicate IDs, invalid URLs, and invalid controlled values fail the command.

## 4. Cluster by incident and workaround

Group records by the recurring job, not by feature requests. Current clusters include:

- `approval_and_disputes`: confirming scope, price, and timeline before work.
- `small_change_admin_overhead`: tiny extras where a full change order costs more than the work.
- `revision_boundaries`: repeated design/copy iterations without a clear allowance.
- `invisible_extra_work`: showing extra value on an invoice after the fact.
- `existing_workflow_alternatives`: spreadsheets, invoices, rate buffers, minimum charges, and formal contracts.

For each cluster, record frequency, recency, consequence severity, existing workaround, current spend, switching cost, and buyer. Do not add a feature merely because several people mention the same tool. First determine whether the existing alternative is already good enough.

## 5. Conduct recent-incident interviews

Use `docs/interview-guide.md`. Spend the first half on the most recent real incident, not the product idea.

Required evidence:

- What exactly was requested and how it arrived.
- The last comparable incident and its date.
- Exact steps from request to estimate, approval, work, and invoice.
- Hours, delay, fee collected, unbilled amount, or dispute consequence where known.
- Tools already used and money actually paid for them.
- A sanitized artifact or screen share when the participant consents.
- A concrete next action: usability test, real-project test, introduction, or paid pilot.

Recruitment must be individualized and permitted by the platform. One relevant follow-up is the maximum unless the person asks for more. Stop immediately on opt-out. Do not buy email lists, send identical direct messages, or record private client data in this repository.

## 6. Test the solution with real work

Use a behavior ladder:

1. Unguided usability test: five target users complete the core estimate-to-message flow.
2. Sanitized real project: the participant uses it for an actual request without exposing confidential data.
3. Client-facing use: the participant sends the change order, message, or approval request to a real client.
4. Repeat use: the participant creates or sends a second change request without operator prompting.
5. Payment: the same buyer completes a real order under clear price, tax, refund, and license terms.

Before adding integrations, consider a concierge test: manually prepare the document or message for a few users from sanitized inputs. This tests whether the output and workflow are wanted before more software is built.

## 7. Build only after a repeated blocker survives

Prioritize by observed frequency, consequence, buyer willingness, implementation cost, support burden, and data risk. Use the smallest release that tests the riskiest assumption.

Every product iteration should preserve:

- English change-order and client-message output.
- Clear fee, hours, delay, and revised-date calculations.
- Browser-local storage and private JSON backup behavior.
- No client text in analytics events.
- Unit, browser, accessibility, responsive, and production smoke checks.
- Honest wording about what is verified and what remains a hypothesis.

Do not build accounts, cloud sync, e-signature, accounting integrations, or mobile apps unless real users identify them as blocking adoption across multiple incidents.

## 8. Publish through one measured channel at a time

Choose one channel for each two-week experiment:

- Rule-compliant community answer to a specific relevant discussion.
- Personalized outreach to someone with a public, relevant reason to talk.
- Search-driven free template and workflow article.
- Short before/after example using fictional or explicitly permitted sanitized data.
- A small fixed-budget ad test only after the application and payment funnel works.

Each placement gets its own UTM source, medium, and campaign. Disclose the ChangePilot relationship when linking. Do not request upvotes, use fake testimonials, or cross-post identical promotional text. Hacker News requires the operator to write and submit its own title and text and to recheck current rules; do not automate or generate that submission.

Track qualified incidents and actual applications alongside traffic. Sessions and click counts are approximate because analytics can be blocked. If analytics is not configured, report them as unknown, not zero.

## 9. Validate price with real payment

Verbal interest and answers to "would you pay" are only price-intent evidence. The strongest early signal is a completed order from an unrelated customer at a consistent offer, followed by successful delivery and no immediate refund or chargeback.

Before enabling checkout:

1. Confirm the seller's country/region, legal entity, payout account, product eligibility, and target customer countries with the selected provider.
2. Confirm taxes, invoices, refunds, consumer-law obligations, reserves, and support requirements.
3. Configure trusted server-side order verification using signed webhooks or API reconciliation.
4. Map only trusted product, variant, and price IDs to entitlements.
5. Make webhook processing idempotent and retain order/event IDs.
6. Test successful payment, failed/pending payment, duplicate events, refund, dispute, revocation, restore, and reconciliation.
7. Publish accurate operator, contact, privacy, terms, refund, and license information.

A checkout link or a browser-local Pro flag does not satisfy these requirements. See `docs/payments.md`.

## 10. Review weekly and decide

Use `docs/pilot-metrics.csv` and the demand report. Review by channel and need cluster:

- Qualified recent incidents and completed interviews.
- Unguided task completion and abandoned steps.
- Sanitized projects, client-facing sends, and repeat use.
- Qualified applications, checkout starts, completed orders, refunds, and disputes.
- Activation failures, backup loss, support time, and privacy complaints.
- Net receipts after provider fees, refunds, chargebacks, and taxes handled on behalf of the seller.

Do not calculate a confident LTV from a few one-time purchases. Track acquisition time and cash cost separately, and do not scale paid ads until the funnel has real payment and fulfillment evidence.

Suggested decision gates:

| Gate | Practical threshold for this early experiment | If missed |
| --- | --- | --- |
| Problem | At least 5 of 10 targeted interviews describe a recent specific incident with a concrete consequence. | Change segment or problem; do not add features. |
| Usability | At least 3 of 5 observed users complete the core flow unguided without a data-loss concern. | Fix the workflow before more distribution. |
| Real use | At least 3 participants use it on sanitized real projects; client-facing sends are stronger. | Investigate switching cost and missing requirements. |
| Payment | Multiple unrelated customers complete the same concrete offer and delivery succeeds. | Test offer, segment, or value; do not call it validated. |
| Repeatability | Purchasers create or send a second change order and support/refund burden is manageable. | Pause acquisition and fix retention or fulfillment. |

After 10 targeted interviews with no recurring painful incident, or after repeated real-use tests show that chat, a template, or an invoice is already sufficient, pivot or stop the current wedge. After 30 days of targeted distribution with no qualified applications, change the channel or offer before buying more traffic. These are small-sample operating thresholds, not statistical proof.

## Current artifacts

- `docs/demand-log.csv`: public and interview evidence.
- `docs/demand-assessments.csv`: human grading and clustering.
- `docs/interview-guide.md`: consent and recent-incident interview script.
- `docs/opportunity-review-2026-12-30.md`: current interpretation and product forks.
- `docs/outreach-queue.csv`: channel actions and rules.
- `docs/pilot-metrics.csv`: weekly aggregate funnel data.
- `docs/payments.md`: provider and fulfillment readiness.
- `docs/launch-checklist.md`: launch, privacy, quality, and distribution checks.

Current verified state remains zero completed interviews, zero real-project tests, zero paid orders, and zero revenue. The product is a working research prototype, not a validated business.
