# ChangePilot

ChangePilot is an English-language browser app for freelancers and small studios. It turns extra client requests into a priced change order, a timeline update, and a client-ready message.

This repository is a working MVP, not a launched business. There are currently no real customer interviews, paid orders, hosted deployment, or configured production payments recorded here.

## What works

- One example workspace on first launch. The example does not count toward the free project limit.
- Multiple change requests with hours, hourly rates, delay days, status, and inclusion in the order.
- Automatic additional fees, hours, total delay, and revised due date.
- Original scope, sender details, order reference, currencies, and payment terms.
- English change-order document and client message with copy, print, and Save as PDF support.
- Draft, sent, approved, and declined request statuses.
- Browser autosave and JSON backup download/import.
- Free plan: one non-example project. Pro: unlimited projects, custom payment terms, and no ChangePilot footer in the printed document.
- Lemon Squeezy license activation with store/product/variant binding.
- Optional Plausible analytics and feedback URL.
- Responsive desktop/mobile layouts and keyboard-accessible dialogs.

## Run locally

Requires Node.js 20.19+ or 22.12+; the verified environment uses Node.js 24.

```powershell
npm install
npm run dev -- --port 4173
```

Open `http://localhost:4173/`.

## Verification

```powershell
npm test
npm run typecheck
npm run test:e2e
npm run build
npm audit --registry=https://registry.npmjs.org
```

The end-to-end tests use local Chrome through Playwright. Install the browser dependency if needed:

```powershell
npx playwright install chrome
```

## Environment variables

Copy `.env.example` to `.env.local` for local configuration. Only `VITE_` variables are exposed to the browser; never put secret API keys in this file or in frontend code.

`.env.production` contains only public deployment URLs for the GitHub Pages release. Replace its GitHub issue URLs if the repository owner or name changes.

| Variable | Purpose |
| --- | --- |
| `VITE_PRO_CHECKOUT_URL` | Lemon Squeezy checkout or Stripe Payment Link. Blank shows that checkout is not connected. |
| `VITE_PRO_PRICE` | Price displayed in the upgrade dialog, for example `$19`. Keep it consistent with checkout. |
| `VITE_LICENSE_API_URL` | License API base. Defaults to `https://api.lemonsqueezy.com/v1/licenses`. |
| `VITE_LEMONSQUEEZY_STORE_ID` | Required with the product and variant IDs for activation. |
| `VITE_LEMONSQUEEZY_PRODUCT_ID` | Expected Lemon Squeezy product ID. |
| `VITE_LEMONSQUEEZY_VARIANT_ID` | Expected Lemon Squeezy variant ID. |
| `VITE_FEEDBACK_URL` | Optional feedback form, email, or community thread. |
| `VITE_PILOT_ISSUE_URL` | Structured pilot application destination shown on `/pilot.html`. |
| `VITE_SUPPORT_EMAIL` | Optional fallback pilot contact when no issue URL is configured. |
| `VITE_PLAUSIBLE_DOMAIN` | Enables Plausible when set together with the script URL. |
| `VITE_PLAUSIBLE_SRC` | Plausible script URL. |

The price and `one-time founding license` wording are currently an experiment, not a validated pricing decision. If the commercial offer changes, update the upgrade dialog as well as the environment value.

## Payments and licensing

1. Create the actual Lemon Squeezy product and variant.
2. Set all three public ID variables and the checkout URL.
3. Use a test license to verify a real successful activation response, wrong-product rejection, expired/disabled keys, and duplicate activation behavior.
4. Deploy the same environment values to production and repeat the purchase-to-activation flow with a real or test order.

The client compares `meta.store_id`, `meta.product_id`, and `meta.variant_id` from the activation response. Missing IDs or mismatches are rejected before Pro is unlocked.

This is convenience licensing, not strong copy protection. Pro state and workspace data live in the browser, so a technical user can modify local storage. There is no server-side entitlement check, periodic revocation check, device deactivation, or cross-device license restore. For meaningful recurring revenue or anti-abuse requirements, add a backend that validates Lemon Squeezy webhooks and entitlements.

If using Stripe Payment Links or another provider, do not present Lemon Squeezy activation as working. Implement that provider's fulfillment flow or remove the license form.

## Data and backups

Workspace data is stored under the browser local-storage key `changepilot.workspace.v1`. It is not uploaded to a ChangePilot server by default. License activation contacts the configured license provider; analytics and feedback are optional and only contact their configured services.

Backup files contain project and client details. Treat them as confidential. Import accepts JSON up to 2 MB, validates the workspace structure, and asks before replacing current data. Import always preserves the current Pro entitlement and ignores `pro` inside the backup. Free workspaces cannot import backups containing more than one non-example project.

Clearing browser storage can permanently remove projects unless a backup exists. Download a JSON backup before switching browsers or devices.

## Deploy statically

```powershell
npm run build
```

Publish the generated `dist/` directory to any static host. `public/_headers` contains basic security headers for compatible hosts such as Netlify and Cloudflare Pages; `vercel.json` provides equivalent headers for Vercel. Configure the production environment variables in the host before building.

The first public release is live at [ChangePilot](https://alanjacksonv5.github.io/changepilot/), [Pilot recruitment](https://alanjacksonv5.github.io/changepilot/pilot.html), and the [free change order template](https://alanjacksonv5.github.io/changepilot/template.html). `scripts/github-api-push.mjs` can update the GitHub branch through the Git Database API when local Git transport is unavailable. It reads `GITHUB_TOKEN` or an existing GitHub credential from Git and uploads only non-ignored workspace files. Inspect the script before running it; it is specific to `AlanJacksonV5/changepilot`.

Before publishing a real domain:

- Update the absolute Open Graph image URLs in `index.html`, `pilot.html`, and `template.html` if the production domain or repository path changes.
- Set a real support/privacy contact and review `docs/privacy.md` and `docs/terms.md`.
- Check the ChangePilot name, domain, trademarks, app-store/search availability, and duplicate products in the target markets.
- Test production checkout, license activation, PDF output, backup restore, and mobile layouts.
- Complete business registration, tax, invoicing, refund, and consumer-law requirements for the seller's country and customers.

## Current limitations

- No accounts, cloud sync, team collaboration, e-signature, invoice generation, or payment collection for the client invoice itself.
- No automatic interpretation of client messages or SOW documents.
- Revised dates use calendar days, not business days or holidays.
- PDF export depends on the browser print dialog and its headers/footers settings.
- Only the five currencies listed in `src/types.ts` are supported.
- No independent security audit or legal review has been performed.

## Demand and launch operations

- `docs/research.md` records evidence and its limits.
- `docs/interview-guide.md` is the English customer interview script.
- `docs/demand-log.csv` is the structured evidence log; it intentionally has no fabricated interviews.
- `docs/launch-checklist.md` covers validation, release, measurement, and payment readiness.
- `docs/launch-copy.md` contains English outreach and listing drafts.
- `docs/privacy.md` and `docs/terms.md` are templates requiring legal review before production use.

After deploying sitemap changes, run `npm run seo:indexnow` to notify IndexNow. An HTTP 200 response is only a crawl notification, not proof of indexing or ranking.
