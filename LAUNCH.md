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

## Pack pricing

The ladder lives in `src/lib/packs.ts` as `packLadder`. Change `off` there to change every pack. Pack total is the single-vial price times the vial count, times one minus `off`, rounded to the cent. Kisspeptin-10 and CJC-1295 (No DAC) stay unpriced, so they have no packs.

| Vials | Off the single-vial price |
| --- | --- |
| 1 | 0% |
| 2 | 5.882% (`4 / 68`), which keeps GHK-Cu 50 mg at $64.00 for two vials |
| 3 | 11.029% (the 2-vial rate × 15/8, the same step as a 2-vial 8% discount rising to 15%) |
| Box of 10 | 11.029%, the same per-vial rate as 3 vials |

| Product | Size | 1 vial | 2 vials | 3 vials | Box of 10 |
| --- | --- | --- | --- | --- | --- |
| GHK-Cu | 50 mg | $34.00 | $64.00 | $90.75 | $302.50 |
| BPC-157 | 10 mg | $45.00 | $84.71 | $120.11 | $400.37 |
| BPC-157 | 5 mg | $35.00 | $65.88 | $93.42 | $311.40 |
| MOTS-c | 10 mg | $48.00 | $90.35 | $128.12 | $427.06 |
| GLOW | 70 mg | $89.00 | $167.53 | $237.55 | $791.84 |
| KLOW | 80 mg | $85.00 | $160.00 | $226.88 | $756.25 |
| Wolverine | 10 mg | $57.00 | $107.29 | $152.14 | $507.13 |
| Wolverine | 20 mg | $90.00 | $169.41 | $240.22 | $800.74 |
| AOD-9604 | 5 mg | $45.00 | $84.71 | $120.11 | $400.37 |
| Bacteriostatic Water | 3 mL | $10.00 | $18.82 | $26.69 | $88.97 |
| Bacteriostatic Water | 10 mL | $15.00 | $28.24 | $40.04 | $133.46 |
| Cagri/Sema Blend | 5 mg / 5 mg | $64.00 | $120.47 | $170.82 | $569.41 |
| Cagrilitide | 5 mg | $50.00 | $94.12 | $133.46 | $444.85 |
| CJC-1295 (No DAC) / Ipamorelin | 5 mg / 5 mg | $65.00 | $122.35 | $173.49 | $578.31 |
| CJC-1295 with DAC | 5 mg | $55.00 | $103.53 | $146.80 | $489.34 |
| CJC-1295 (No DAC) | 5 mg | — | — | — | — |
| DSIP | 5 mg | $35.00 | $65.88 | $93.42 | $311.40 |
| Epithalon | 10 mg | $35.00 | $65.88 | $93.42 | $311.40 |
| IGF1-LR3 | 1 mg | $70.00 | $131.76 | $186.84 | $622.79 |
| Ipamorelin | 5 mg | $34.00 | $64.00 | $90.75 | $302.50 |
| KPV | 10 mg | $50.00 | $94.12 | $133.46 | $444.85 |
| Kisspeptin-10 | 10 mg | — | — | — | — |
| Melanotan 2 | 10 mg | $40.00 | $75.29 | $106.76 | $355.88 |
| NAD+ | 500 mg | $60.00 | $112.94 | $160.15 | $533.82 |
| Oxytocin | 5 mg | $42.00 | $79.06 | $112.10 | $373.68 |
| PT-141 | 10 mg | $50.00 | $94.12 | $133.46 | $444.85 |
| Retatrutide | 10 mg | $75.00 | $141.18 | $200.18 | $667.28 |
| Retatrutide | 30 mg | $155.00 | $291.76 | $413.71 | $1,379.04 |
| Selank | 5 mg | $25.00 | $47.06 | $66.73 | $222.43 |
| Semaglutide | 5 mg | $38.00 | $71.53 | $101.43 | $338.09 |
| Semaglutide | 10 mg | $55.00 | $103.53 | $146.80 | $489.34 |
| Semax | 30 mg | $62.00 | $116.71 | $165.49 | $551.62 |
| Sermorelin | 5 mg | $35.00 | $65.88 | $93.42 | $311.40 |
| SS-31 | 10 mg | $50.00 | $94.12 | $133.46 | $444.85 |
| TA-1 | 10 mg | $80.00 | $150.59 | $213.53 | $711.76 |
| TB-500 | 10 mg | $40.00 | $75.29 | $106.76 | $355.88 |
| Tesamorelin | 10 mg | $65.00 | $122.35 | $173.49 | $578.31 |
| Tirzepatide | 10 mg | $65.00 | $122.35 | $173.49 | $578.31 |
| Tirzepatide | 30 mg | $120.00 | $225.88 | $320.29 | $1,067.65 |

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
