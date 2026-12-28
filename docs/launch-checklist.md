# Launch and validation checklist

Status date: 2026-12-28. The MVP, pilot page, public repository, and free template are live on GitHub Pages. Automated checks pass. No real customer interview, production payment, paid order, or revenue has been verified.

## Current blockers

- Optional custom domain and final name/trademark review.
- Confirmation of the seller's legal entity and country, plus a payment provider that accepts that entity and payout profile.
- Real checkout, signed-webhook fulfillment, and refund/revocation testing.
- Support contact and a reviewed privacy policy and terms.
- At least five real problem interviews and observed real-project use.
- Production purchase-to-entitlement test and reconciliation against provider orders.

## 1. Validate the problem

- [ ] Recruit participants from freelance communities, existing networks, and agency directories.
- [ ] Complete five recent-incident interviews using `interview-guide.md`.
- [ ] Record pseudonymized evidence in `demand-log.csv`.
- [ ] Observe at least three users creating a change request without guidance.
- [ ] Ask three relevant users to test with a sanitized real project.
- [ ] Identify the dominant segment: designer, developer, copywriter, marketer, studio owner, or another group.
- [ ] Do not add integrations before repeated evidence identifies the most costly workflow.

Gate: a broader launch is justified when several users have a recent painful incident and at least three complete the real workflow independently. Interviews alone do not prove willingness to pay.

## 2. Prepare the commercial release

- [ ] Choose one narrow segment and one primary promise.
- [ ] Test a concrete offer with pilot users; keep the displayed price consistent with checkout.
- [ ] Use `payments.md` to select a provider eligible for the seller entity, country, payout account, product, and target customers.
- [ ] Configure the real product, price, checkout, success/cancel URLs, and signed webhook endpoint.
- [ ] Verify webhook signatures and event freshness; map only trusted product and price IDs to the offer.
- [ ] Store provider event and order IDs with idempotent processing so retries cannot issue duplicate entitlements.
- [ ] Test successful payment, pending/failed payment, duplicate webhook, refund, dispute, revocation, and order lookup/reconciliation.
- [ ] Deliver a durable entitlement or license and define restore, device, support, and revocation behavior.
- [ ] Keep webhook secrets and provider API keys server-side; never expose them through `VITE_` variables.
- [ ] Replace all legal and contact placeholders and obtain professional review where needed.
- [ ] Confirm seller identity, payout, invoice, sales-tax/VAT, refund, and consumer-law obligations.

Pricing experiment: the displayed `$19` one-time founding offer is only a hypothesis until checkout and fulfillment are live. Use the same total price, taxes, billing terms, refund policy, and license terms in the app and at checkout. Compare actual paid conversion and refund/support burden, not compliments. Do not infer a market price from ScopeClause's subscription plans or any third-party directory.

## 3. Harden the production build

- [ ] Set every production `VITE_` variable and rebuild.
- [ ] Run unit, type, E2E, production build, and dependency audit checks.
- [ ] Open the production URL in Chrome, Edge, Firefox, and Safari or BrowserStack.
- [ ] Test 390 px, 768 px, 1280 px, and 1440 px layouts.
- [ ] Print a multipage order and inspect page breaks, colors, margins, and headers/footers.
- [ ] Test copy fallback, JSON export/import, malformed backups, free-project limits, and browser storage disabled/full.
- [ ] Verify no client text is sent to analytics and no secret exists in the JavaScript bundle.
- [ ] Add a real OG image absolute URL after assigning the production domain and validate social previews.
- [ ] Run an accessibility audit and keyboard-only pass.

## 4. Publish and distribute

Use `outreach-queue.csv` for the prioritized next actions and `launch-copy.md` for tailored drafts. Verify current community rules and account eligibility immediately before posting.

- [x] Deploy `dist/` to GitHub Pages and verify HTTPS.
- [x] Publish a copyable free change order template for search-driven acquisition.
- [ ] Verify search-engine indexing and webmaster ownership; an IndexNow submission is only a crawl ping, not proof of indexing.
- [x] Submit the template URL to IndexNow and verify the hosted key response; submission returned HTTP 200 on 2026-12-25.
- [ ] Post one relevant, rule-compliant feedback request in each selected community; do not cross-post identical spam.
- [ ] Contact only people or businesses with a relevant, public reason to receive a personalized message.
- [ ] Publish one short workflow article or video showing a real before/after example with fictional data.
- [ ] Respond publicly to questions and record objections in the demand log.
- [ ] Avoid fake accounts, upvote rings, paid undisclosed reviews, mass email, and misleading revenue claims.

## 5. Measure and decide

Use UTM parameters on different posts and the checkout link. Plausible events currently include `project_created`, `upgrade_paywall_opened`, and `change_order_printed`; configure goals if using Plausible. Event data is aggregate and can be blocked, so do not treat it as a complete funnel.

Review weekly:

- Qualified recent incidents and participant segment.
- Prototype-to-real-project pilot conversion.
- Visitor-to-project activation, where measurable.
- Checkout clicks, completed orders, webhook failures, fulfillment errors, refunds, disputes, and revocations.
- Support topics, backup failures, and lost-data reports.
- Time saved or unpaid scope recovered as self-reported evidence, clearly labeled.

Decision after the first 20 qualified interviews or 30 days of targeted distribution, whichever comes first: continue with the same niche, change the workflow, change the segment/offer, or stop. Do not optimize social signups while paid conversion remains untested.
