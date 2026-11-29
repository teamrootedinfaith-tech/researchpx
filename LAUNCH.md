# Launch checklist

The storefront builds a full catalog and a working bag. Several items are intentionally blank. Replace each placeholder with confirmed information before taking payment or asking search engines to index the site.

## Switches in `src/config.ts`

- `url` — done. Confirmed as `https://researchpx.com`. Canonical URLs, Open Graph, and the sitemap use it.
- `supportEmail` — leave empty until a real inbox exists. The inquiry form only downloads a text draft and does not send mail.
- `paymentsLive` — keep `false` while Stripe is in test mode. Card charges go through `src/lib/payments.ts`. Do not commit secret keys.
- `readyForIndexing` — keep `false` until payments, shipping terms, and document copy are real. While it is false, pages send `noindex` and `robots.txt` disallows crawlers.

## Filled from Wholesale Peptide Labs

The supplier storefront (password-gated) is the source for the certificates in `public/coas/` and the handling lines on each product page.

Filled:

- Form: lyophilized powder for every peptide listing, matching the supplier’s product pages. Bacteriostatic water stays a liquid diluent in 3 mL and 10 mL.
- Storage: no numeric temperature was published. The FAQ says most lyophilized compounds should be kept cool, dry, and away from direct light. The shipping policy says lyophilized peptides remain stable at ambient temperatures throughout normal transport.
- Reconstitution: still not published. No solvent or volume was on the listings or the certificates, so none was added.
- Blend measurements: GLOW, KLOW, Wolverine, Cagri/Sema, and CJC-1295 (no DAC) / Ipamorelin now show the component amounts measured on each certificate lot. Those figures are assay results, not a formula promised for every future vial.
- Certificates: every posted supplier PDF is now attached to a catalog size, including Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg. Each Documents tab and the documents page show lot, laboratory, date, tests, and the purity printed on that PDF.
- Two reports are below the laboratory’s own >98% line and are shown that way: CJC-1295 with DAC lot 1300 at 92.35%, and IGF1-LR3 lot 1400_IGF at 95.07%.

Still open:

- Support email, indexing, confirmed shipping rates, handling time, ship-from location, countries served, return window, and refund method. The homepage FAQ points at `/shipping/` for rates and returns and does not state a ship date, a rate, or a return window.
- Stripe test keys, a hosted database, Google OAuth, Twilio, bank details, and crypto wallets. The list is in “What the owner must set up” below.
- Reconstitution volumes. Do not add them unless the supplier publishes a solvent and a volume that is not a dose.
- Bacteriostatic water has no certificate. Benzyl alcohol concentration is still unpublished.
- Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg still need real bottle photographs. The catalog shows a neutral “Image coming soon” placeholder for both. Do not put the old illustrated vials back.
- GHK-Cu 100 mg appears as a dosage label on the supplier product record but is not a purchasable variation and has no certificate. It was not added.
- Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg are in the catalog with certificates. Their prices are placeholders: the supplier did not publish a price for either single vial, and ResearchPX prices for other sizes do not fix a number for these two. Set `price` on those options in `src/data/catalog.ts` before they can be added to a bag.
- Confirmed sizes already on the site, with certificates: Retatrutide 10 mg and 30 mg, Semaglutide 5 mg and 10 mg, Tirzepatide 10 mg and 30 mg, BPC-157 5 mg and 10 mg, Wolverine 10 mg (5/5) and 20 mg (10/10), Bacteriostatic Water 3 mL and 10 mL (water has no certificate).


## Label artwork

Catalog cards, product pages, the cart, and checkout use the owner’s bottle photographs, resized to 1400×1400 WebP. `NAD_500mg` is the NAD+ 500 mg vial. Labels can still print a sample lot number or “COA verified.” The site says that printed line is not the certificate.

Still missing a real bottle photograph:

- Kisspeptin-10, 10 mg
- CJC-1295 (No DAC), 5 mg

Every other catalog size has a matching photograph. No extra sizes were in the upload.

## Box-of-10 photo

The product page shows a ResearchPX kit graphic next to the real vial for the box of 10. That graphic is a placeholder. It is not a photograph of a shipping box. Replace it when a real box photo exists.

## Pack pricing

The ladder lives in `src/lib/packs.ts` as `packLadder`. Change `off` there to change every pack. The raw total is the single-vial price times the vial count, times one minus `off`. `retailPackPrice` then floors that to a whole dollar, so the charged price is never higher than the raw discount and never higher than buying the vials one at a time. A raw total that is already a whole dollar stays there. GHK-Cu 50 mg, two vials, stays $64. Kisspeptin-10 and CJC-1295 (No DAC) stay unpriced, so they have no packs.

| Vials | Off the single-vial price |
| --- | --- |
| 1 | 0% |
| 2 | 5.882% (`4 / 68`), which keeps GHK-Cu 50 mg at $64.00 for two vials |
| 3 | 11.029% (the 2-vial rate × 15/8, the same step as a 2-vial 8% discount rising to 15%) |
| Box of 10 | 11.029%, the same per-vial rate as 3 vials |

| Product | Size | 1 vial | 2 vials | 3 vials | Box of 10 |
| --- | --- | --- | --- | --- | --- |
| GHK-Cu | 50 mg | $34 | $64 | $90 | $302 |
| BPC-157 | 10 mg | $45 | $84 | $120 | $400 |
| BPC-157 | 5 mg | $35 | $65 | $93 | $311 |
| MOTS-c | 10 mg | $48 | $90 | $128 | $427 |
| GLOW | 70 mg | $89 | $167 | $237 | $791 |
| KLOW | 80 mg | $85 | $160 | $226 | $756 |
| Wolverine | 10 mg | $57 | $107 | $152 | $507 |
| Wolverine | 20 mg | $90 | $169 | $240 | $800 |
| AOD-9604 | 5 mg | $45 | $84 | $120 | $400 |
| Bacteriostatic Water | 3 mL | $10 | $18 | $26 | $88 |
| Bacteriostatic Water | 10 mL | $15 | $28 | $40 | $133 |
| Cagri/Sema Blend | 5 mg / 5 mg | $64 | $120 | $170 | $569 |
| Cagrilitide | 5 mg | $50 | $94 | $133 | $444 |
| CJC-1295 (No DAC) / Ipamorelin | 5 mg / 5 mg | $65 | $122 | $173 | $578 |
| CJC-1295 with DAC | 5 mg | $55 | $103 | $146 | $489 |
| CJC-1295 (No DAC) | 5 mg | — | — | — | — |
| DSIP | 5 mg | $35 | $65 | $93 | $311 |
| Epithalon | 10 mg | $35 | $65 | $93 | $311 |
| IGF1-LR3 | 1 mg | $70 | $131 | $186 | $622 |
| Ipamorelin | 5 mg | $34 | $64 | $90 | $302 |
| KPV | 10 mg | $50 | $94 | $133 | $444 |
| Kisspeptin-10 | 10 mg | — | — | — | — |
| Melanotan 2 | 10 mg | $40 | $75 | $106 | $355 |
| NAD+ | 500 mg | $60 | $112 | $160 | $533 |
| Oxytocin | 5 mg | $42 | $79 | $112 | $373 |
| PT-141 | 10 mg | $50 | $94 | $133 | $444 |
| Retatrutide | 10 mg | $75 | $141 | $200 | $667 |
| Retatrutide | 30 mg | $155 | $291 | $413 | $1,379 |
| Selank | 5 mg | $25 | $47 | $66 | $222 |
| Semaglutide | 5 mg | $38 | $71 | $101 | $338 |
| Semaglutide | 10 mg | $55 | $103 | $146 | $489 |
| Semax | 30 mg | $62 | $116 | $165 | $551 |
| Sermorelin | 5 mg | $35 | $65 | $93 | $311 |
| SS-31 | 10 mg | $50 | $94 | $133 | $444 |
| TA-1 | 10 mg | $80 | $150 | $213 | $711 |
| TB-500 | 10 mg | $40 | $75 | $106 | $355 |
| Tesamorelin | 10 mg | $65 | $122 | $173 | $578 |
| Tirzepatide | 10 mg | $65 | $122 | $173 | $578 |
| Tirzepatide | 30 mg | $120 | $225 | $320 | $1,067 |

## Purchase flow

One-time checkout can be a guest or an account. The cart stays in the browser through sign-in. Subscriptions require a verified account. Guest orders can be linked later by signing up with the same email. Orders are stored in the database. Verified accounts see them on `/account/` with the lot and certificate link. Posted certificates stay on `/documents/`.

Cards go through the adapter in `src/lib/payments.ts` (`getCardProcessor`). Stripe PaymentIntents use `automatic_payment_methods`, so Apple Pay can appear in the Payment Element when the Stripe account and the browser allow it. Replacing Stripe means replacing that adapter. Bank transfer and crypto do not call a processor: the order is saved as `pending_bank` or `pending_crypto`, merchandise after any promo is reduced by 8%, and the buyer sees `BANK_INSTRUCTIONS` or `CRYPTO_INSTRUCTIONS`. Shipping is not discounted.

`LAB10` is a sample promo for 10% off merchandise. Replace or remove it in `src/lib/commerce.ts`.

Free Express 2-Day Shipping applies at $200 of merchandise, and on every Founder order. Below that, standard tracked is $9.95 and Express 2-Day Shipping is $24.95. When Express 2-Day is free, standard tracked is $0 as well. Tax is not calculated. Package protection and reward points are hooks in `src/lib/commerce.ts` and are not shown.

The site is a Next.js server app (no static export) so auth cookies, order APIs, and the Stripe webhook can run. The Prisma provider is Postgres. `npm run build` does not need a database: if `DATABASE_URL` is set, the build runs `prisma db push --skip-generate` before `next build`. If it is missing, signup and checkout return a 503 that says accounts or checkout are temporarily unavailable, and guest checkout copy still tells the shopper what happened.

Local Postgres:

```bash
docker run --name researchpx-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=researchpx -p 5432:5432 -d postgres:16
```

Set `DATABASE_URL` and `DATABASE_URL_UNPOOLED` to `postgresql://postgres:postgres@localhost:5432/researchpx`.

Orders ship in 1 business day. That line is confirmed. There is no cutoff time. `shipsNextBusinessDay` in `src/config.ts` is true.

## What the owner must set up

Create accounts, then put the values in the host’s environment. Names match `.env.example`. Never commit the filled `.env`.

| Variable | Account to create | What to paste |
| --- | --- | --- |
| `DATABASE_URL` | Neon via the Vercel Marketplace (Storage). | Pooled connection string. Neon names it `DATABASE_URL`. If only `POSTGRES_PRISMA_URL` or `POSTGRES_URL` is present, the app copies that into `DATABASE_URL` at startup. |
| `DATABASE_URL_UNPOOLED` | Same Neon integration. | Direct connection. Neon names it `DATABASE_URL_UNPOOLED` (older name `POSTGRES_URL_NON_POOLING`). `prisma db push` uses it. If it is missing, the build falls back to `DATABASE_URL`. |
| `NEXT_PUBLIC_SITE_URL` | — | `https://researchpx.com`. Verification and COA links in email use this origin. |
| `RESEND_API_KEY` | [Resend](https://resend.com/) | API key. Leave empty on staging; the app logs the verification link and shows it on the check-email screen instead of crashing. |
| `EMAIL_FROM` | Resend domain | Sender on a domain verified in Resend. Add the SPF and DKIM DNS records Resend shows, then use an address on that domain, for example `ResearchPX <orders@researchpx.com>`. |
| `EMAIL_REPLY_TO` | The inbox that should receive replies | Optional. Use the same verified domain. |
| `COMMUNITY_URL` | The community the owner chooses | Full URL. Leave empty to hide the community block on the confirmation page and in the order email. |
| `supportEmail` | Not an env var. Set it in `src/config.ts` when Rob has an inbox. | Until then the confirmation says the support email is not published. |
| `founderName` | Not an env var. Set it in `src/config.ts`. | Blank signs the note as “The ResearchPX team”. |
| `founderPhoto` | Not an env var. A public image path or URL in `src/config.ts`. | Hidden when blank. |
| `shipsNextBusinessDay` | Not an env var. Boolean in `src/config.ts`. | Leave `false`. “Ships in 1 business day” is not verified. The page says “Tracked shipping on every order” instead. |
| `socialLinks` | Not an env var. Array in `src/config.ts`. | Hidden when empty. |
| `STRIPE_SECRET_KEY` | [Stripe](https://dashboard.stripe.com/test/apikeys) test mode | Secret key (`sk_test_…`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Same Stripe account | Publishable key (`pk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook endpoint `https://researchpx.vercel.app/api/stripe/webhook/` | Signing secret (`whsec_…`) |
| `GOOGLE_CLIENT_ID` | Google Cloud OAuth client, redirect `https://researchpx.com/api/auth/google/callback/` | Client id |
| `GOOGLE_CLIENT_SECRET` | Same OAuth client | Client secret |
| `TWILIO_ACCOUNT_SID` | [Twilio](https://www.twilio.com/) SMS-capable number | Account SID |
| `TWILIO_AUTH_TOKEN` | Same Twilio account | Auth token |
| `TWILIO_FROM_NUMBER` | Same Twilio account | E.164 from number |
| `BANK_INSTRUCTIONS` | The laboratory’s own bank | Account name, bank, routing number, account number, and the reference buyers should use (the order number). |
| `CRYPTO_INSTRUCTIONS` | Wallets the owner controls, or a crypto processor | Asset, network, and address for each coin accepted. Do not invent these. |

Until Twilio is set, development shows the phone code on the sign-in screen. Production returns an error instead of the code. Until Stripe keys exist, card checkout is refused and bank or crypto can still be placed as pending. Until `BANK_INSTRUCTIONS` and `CRYPTO_INSTRUCTIONS` are set, the pending order tells the buyer that details are not configured. Do not put account numbers or wallet addresses in the repository.

Stripe webhook endpoint (the trailing slash is required because `trailingSlash` is true and Stripe does not follow redirects):

`https://researchpx.vercel.app/api/stripe/webhook/`

Select these events:

- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

A valid event this handler does not act on still returns HTTP 200. A bad signature returns HTTP 400. The same path is what the build accepts with no Stripe env vars: the route stays in the app and only rejects calls when `STRIPE_WEBHOOK_SECRET` is missing.

Deploy on Vercel as a Next.js app. Point the Stripe webhook at `https://researchpx.vercel.app/api/stripe/webhook/`. Keep `paymentsLive` false until a live (non-test) processor is confirmed.

Staging signup needs a database. In the Vercel dashboard open the researchpx project, then Storage, then Neon, and connect it to Production and Preview. Redeploy. The build applies the schema when `DATABASE_URL` is present. Neon should show `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct). Older integrations use `POSTGRES_PRISMA_URL` and `POSTGRES_URL_NON_POOLING`; those are accepted as fallbacks.

Google sign-in uses `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. In Google Cloud, configure the OAuth consent screen, then create a Web application OAuth client.

Authorized JavaScript origins:

- `https://researchpx.vercel.app`
- `https://researchpx.com`
- `https://www.researchpx.com`
- `http://localhost:3000`

Authorized redirect URIs:

- `https://researchpx.vercel.app/api/auth/google/callback/`
- `https://researchpx.com/api/auth/google/callback/`
- `https://www.researchpx.com/api/auth/google/callback/`
- `http://localhost:3000/api/auth/google/callback/`

The redirect path includes the trailing slash. Leave `GOOGLE_OAUTH_MOCK` unset on Vercel. It is only for a local test server.

Resend (`RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`) is optional for the first signup. Without it, the verification link is shown on the check-email screen and written to the server log. `supportEmail`, `founderName`, and `founderPhoto` stay in `src/config.ts`. The signature stays “The ResearchPX team” until `founderName` is set.

## Copy still open

- Shipping page section “Owner must confirm before launch.”
- Inquiry form: sending is not connected.
- Live (non-test) card processor. Test-mode Stripe is wired; keys are still empty.
- Reconstitution volumes.
- Bacteriostatic water certificate.
- Prices for Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg. Both show “Price to be confirmed” and cannot be added to a bag until a number is set.

## Catalog carried over

Prices, pack rules, help topics, and research-use language match the preview storefront, including GHK-Cu 50 mg at $34 and the two-pack at $64 ($32 per vial). Supplier wholesale prices were not copied over the ResearchPX catalog prices.
