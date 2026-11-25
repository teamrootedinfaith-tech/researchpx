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

- Support email, indexing, confirmed shipping rates, handling time, ship-from location, countries served, return window, and refund method.
- Stripe test keys, a hosted database, Google OAuth, Twilio, bank details, and crypto wallets. The list is in “What the owner must set up” below.
- Reconstitution volumes. Do not add them unless the supplier publishes a solvent and a volume that is not a dose.
- Bacteriostatic water has no certificate. Benzyl alcohol concentration is still unpublished.
- `front_labels.zip` still could not be opened. Kisspeptin-10 and CJC-1295 (No DAC) use drawn ResearchPX vial illustrations, not supplier photographs.
- GHK-Cu 100 mg appears as a dosage label on the supplier product record but is not a purchasable variation and has no certificate. It was not added.
- Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg are in the catalog with certificates. Their prices are placeholders: the supplier did not publish a price for either single vial, and ResearchPX prices for other sizes do not fix a number for these two. Set `price` on those options in `src/data/catalog.ts` before they can be added to a bag.
- Confirmed sizes already on the site, with certificates: Retatrutide 10 mg and 30 mg, Semaglutide 5 mg and 10 mg, Tirzepatide 10 mg and 30 mg, BPC-157 5 mg and 10 mg, Wolverine 10 mg (5/5) and 20 mg (10/10), Bacteriostatic Water 3 mL and 10 mL (water has no certificate).


## Label artwork

Product photos are illustrations. Some labels print sample lot numbers and lines such as “COA verified” or “batch tested.” The site tells visitors that artwork is not a certificate. Before launch, either:

- replace the photos with labels that match released lots, and publish the real COA beside each entry, or
- remove testing and lot lines from the artwork so they cannot be read as released results.

The photographs were taken from the existing ResearchPX preview. The uploaded label archive could not be opened in the build environment, so the image set is the 37 front labels plus the GHK-Cu two-pack photo referenced by the live catalog. If the archive contains additional vial sizes that are not in `src/data/catalog.ts`, add those products, prices, and files before launch.

## Purchase flow

Checkout requires an account. Phone codes, email and password, and Google (when configured) all create the same session cookie. Orders are stored in the database and listed on `/account/`. Posted certificates stay on `/documents/`; the account links there.

Cards go through the adapter in `src/lib/payments.ts` (`getCardProcessor`). Stripe PaymentIntents use `automatic_payment_methods`, so Apple Pay can appear in the Payment Element when the Stripe account and the browser allow it. Replacing Stripe means replacing that adapter. Bank transfer and crypto do not call a processor: the order is saved as `pending_bank` or `pending_crypto`, merchandise after any promo is reduced by 8%, and the buyer sees `BANK_INSTRUCTIONS` or `CRYPTO_INSTRUCTIONS`. Shipping is not discounted.

`LAB10` is a sample promo for 10% off merchandise. Replace or remove it in `src/lib/commerce.ts`.

Free shipping at $250, tracked ground at $9.95, and expedited at $24.95 are provisional. Tax is not calculated. Package protection and reward points are hooks in `src/lib/commerce.ts` and are not shown.

The site is a Next.js server app (no static export) so auth cookies, order APIs, and the Stripe webhook can run. SQLite is for local development only.

## What the owner must set up

Create accounts, then put the values in the host’s environment. Names match `.env.example`. Never commit the filled `.env`.

| Variable | Account to create | What to paste |
| --- | --- | --- |
| `DATABASE_URL` | Neon, Supabase, or another hosted Postgres. Turso also works if the Prisma provider is changed to match. | Connection string. Then set `provider = "postgresql"` in `prisma/schema.prisma` and run `npx prisma db push`. |
| `NEXT_PUBLIC_SITE_URL` | — | `https://researchpx.com` |
| `STRIPE_SECRET_KEY` | [Stripe](https://dashboard.stripe.com/test/apikeys) test mode | Secret key (`sk_test_…`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Same Stripe account | Publishable key (`pk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook endpoint `https://researchpx.com/api/stripe/webhook/` event `payment_intent.succeeded` | Signing secret (`whsec_…`) |
| `GOOGLE_CLIENT_ID` | Google Cloud OAuth client, redirect `https://researchpx.com/api/auth/google/callback/` | Client id |
| `GOOGLE_CLIENT_SECRET` | Same OAuth client | Client secret |
| `TWILIO_ACCOUNT_SID` | [Twilio](https://www.twilio.com/) SMS-capable number | Account SID |
| `TWILIO_AUTH_TOKEN` | Same Twilio account | Auth token |
| `TWILIO_FROM_NUMBER` | Same Twilio account | E.164 from number |
| `BANK_INSTRUCTIONS` | The laboratory’s own bank | Account name, bank, routing number, account number, and the reference buyers should use (the order number). |
| `CRYPTO_INSTRUCTIONS` | Wallets the owner controls, or a crypto processor | Asset, network, and address for each coin accepted. Do not invent these. |

Until Twilio is set, development shows the phone code on the sign-in screen. Production returns an error instead of the code. Until Stripe keys exist, card checkout is refused and bank or crypto can still be placed as pending. Until `BANK_INSTRUCTIONS` and `CRYPTO_INSTRUCTIONS` are set, the pending order tells the buyer that details are not configured. Do not put account numbers or wallet addresses in the repository.

Deploy on Vercel as a Next.js app. Set the env vars in the Vercel project. Point the Stripe webhook at the production URL. Keep `paymentsLive` false until a live (non-test) processor is confirmed.

## Copy still open

- Shipping page section “Owner must confirm before launch.”
- Inquiry form: sending is not connected.
- Live (non-test) card processor. Test-mode Stripe is wired; keys are still empty.
- Reconstitution volumes.
- Bacteriostatic water certificate.
- Prices for Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg. Both show “Price to be confirmed” and cannot be added to a bag until a number is set.

## Catalog carried over

Prices, pack rules, help topics, and research-use language match the preview storefront, including GHK-Cu 50 mg at $34 and the two-pack at $64 ($32 per vial). Supplier wholesale prices were not copied over the ResearchPX catalog prices.
