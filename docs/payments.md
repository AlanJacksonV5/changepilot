# Payments and entitlement readiness

Status reviewed: 2026-12-25. No payment provider has been approved or connected for ChangePilot, and no paid order has been verified.

## Provider decision

The provider must accept the operator's actual legal entity and payout profile before any checkout work is treated as production-ready. Product category, customer geography, tax handling, reserves, refund terms, and review time also matter.

| Option | Current relevance | Decision needed |
| --- | --- | --- |
| Lemon Squeezy | Closed to new sign-ups. Its official FAQ says transaction processing ends on 2027-03-31. Existing stores may use the legacy integration during migration. | Use only for an existing account; do not build a new store launch around it. |
| Stripe Managed Payments | Merchant of record for eligible software and digital-product sellers. Official eligibility lists supported business locations including the US, Canada, UK, EU, Australia, Hong Kong, Japan, and Singapore, but not mainland China. It also lists China among restricted customer countries. | Confirm the seller entity location and the target customer countries. Account and product eligibility remain subject to Stripe review. |
| Paddle | Merchant of record focused on software, SaaS, apps, and digital products, with public material for China-based software companies. | Confirm mainland China or other entity support, payout method, product approval, fees, tax scope, reserves, and customer-country restrictions in writing during onboarding. Marketing material is not account approval. |
| Other reseller, Paddle alternative, or local payment provider | May fit a specific entity or market, but capability and compliance vary. | Verify merchant of record versus payment-service-provider responsibilities, tax invoices, refunds, disputes, payout, software category, and supported customers. |

Official references:

- Lemon Squeezy update and FAQ: https://www.lemonsqueezy.com/
- Stripe Managed Payments eligibility: https://docs.stripe.com/payments/managed-payments/eligibility
- Paddle China overview: https://www.paddle.com/cn/payment-solutions/china

Do not incorporate a US or other foreign entity solely because a provider's marketing page suggests it. Entity formation, banking, tax, and legal obligations require professional advice.

## What a checkout link does not solve

A hosted checkout link can collect payment, but setting `VITE_PRO_CHECKOUT_URL` does not prove that payment succeeded or deliver Pro. The current browser-local Pro flag is also not a secure entitlement system.

The minimum production flow is:

1. The operator creates the exact product and price and records trusted provider IDs server-side.
2. The app opens a provider-hosted checkout with the correct price and success/cancel URLs.
3. The provider sends signed events to a server endpoint, or the server retrieves the order directly from the provider API.
4. The server verifies the signature, timestamp, event type, order status, currency, amount, and product/price mapping.
5. The server stores the provider event ID and order ID and processes each event idempotently.
6. The server creates or extends an entitlement and delivers a license key, signed download, account entitlement, or recovery link.
7. Refund, cancellation, chargeback, subscription expiry, and dispute events update or revoke the entitlement according to the offer and law.
8. A scheduled reconciliation catches missed or delayed webhooks by querying paid orders and comparing them with entitlements.

Never trust a browser callback, query parameter, `pro=true`, or client-supplied price as proof of purchase. Keep API keys, webhook secrets, and database credentials server-side. Do not put them in `VITE_` variables or commit `.env.local`.

## Smallest safe implementation for this MVP

For a one-time founding license, use one server endpoint and a small durable database rather than a large billing platform:

- `POST /webhooks/provider`: verify signature and timestamp, persist the raw event ID, and enqueue processing.
- `GET /api/entitlement?order=...`: return only the entitlement associated with a verified recovery token or authenticated customer session.
- `POST /api/reconcile`: an internal scheduled job that queries recent provider orders and fills missed events.
- Entitlement record: provider, order ID, event ID, product/price ID, purchaser reference, status, issued-at, expires-at where applicable, and revocation reason.
- Delivery: provider receipt plus a recovery link or license email. Do not expose other customers' records through sequential IDs.
- Operations: alert on webhook signature failures, processing errors, paid orders without entitlements, and refund/revocation mismatches.

If accounts are not ready, a manual but verified fulfillment process can be used for the first few pilot orders: query the provider dashboard/API for the paid order, record the order ID, issue a random license through the support process, and reconcile daily. Mark this as manual operations, not automated delivery. Never issue Pro from a forwarded payment screenshot alone.

## Acceptance tests before launch

- Test-mode checkout at the displayed price and currency.
- Valid signature, invalid signature, stale timestamp, duplicate event, and out-of-order events.
- Approved, pending, failed, canceled, refunded, disputed, and reversed payments as supported by the provider.
- Wrong product or price ID and tampered success redirect.
- Entitlement delivery and recovery after browser storage is cleared.
- Revocation behavior and support lookup without exposing personal data.
- Reconciliation after deliberately disabling the webhook endpoint.
- Production privacy policy, terms, refund window, taxes/invoices, support contact, and data-retention wording matching the selected provider.

Record the provider, account country, product ID, price ID, test order IDs, and verification date here after they exist. Do not record secret keys, full payment details, or customer personal data in this repository.
