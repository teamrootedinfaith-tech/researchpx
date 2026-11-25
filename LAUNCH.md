# Launch checklist

The storefront builds a full catalog and a working bag. Several items are intentionally blank. Replace each placeholder with confirmed information before taking payment or asking search engines to index the site.

## Switches in `src/config.ts`

- `url` — done. Confirmed as `https://researchpx.com`. Canonical URLs, Open Graph, and the sitemap use it.
- `supportEmail` — leave empty until a real inbox exists. The inquiry form only downloads a text draft and does not send mail.
- `paymentsLive` — keep `false` until `createCheckoutSession()` in `src/lib/payments.ts` returns a hosted payment URL from a server-side function. Do not put processor secret keys in this repository, and do not collect card numbers on these pages.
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

- Payments, support email, indexing, shipping rates, handling time, ship-from location, countries served, return window, and refund method.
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

## Payments

Checkout saves an unpaid `OrderDraft` in the browser and offers a JSON download. Nothing is transmitted.

To connect a processor later:

1. Add a server or edge function that creates a hosted checkout session from an `OrderDraft`.
2. Point `createCheckoutSession()` at that function and return `{ ok: true, url }`.
3. Set `paymentsLive` only after a test payment succeeds.
4. Calculate shipping and tax in that same step. This static site leaves both as `null`.

## Copy still open

- Shipping page section “Owner must confirm before launch.”
- Inquiry form: sending is not connected.
- Checkout payment panel.
- Reconstitution volumes.
- Bacteriostatic water certificate.
- Prices for Kisspeptin-10 10 mg and CJC-1295 (No DAC) 5 mg. Both show “Price to be confirmed” and cannot be added to a bag until a number is set.

## Catalog carried over

Prices, pack rules, help topics, and research-use language match the preview storefront, including GHK-Cu 50 mg at $34 and the two-pack at $64 ($32 per vial). Supplier wholesale prices were not copied over the ResearchPX catalog prices.
