# Launch checklist

The storefront builds a full catalog and a working bag. Several items are intentionally blank. Replace each placeholder with confirmed information before taking payment or asking search engines to index the site.

## Switches in `src/config.ts`

- `url` — confirm `https://researchpx.com` is the domain you control. Canonical and Open Graph URLs use it.
- `supportEmail` — leave empty until a real inbox exists. The inquiry form only downloads a text draft and does not send mail.
- `paymentsLive` — keep `false` until `createCheckoutSession()` in `src/lib/payments.ts` returns a hosted payment URL from a server-side function. Do not put processor secret keys in this repository, and do not collect card numbers on these pages.
- `readyForIndexing` — keep `false` until payments, shipping terms, and document copy are real. While it is false, pages send `noindex` and `robots.txt` disallows crawlers.

## Do not invent

- Lot numbers, purity percentages, or certificates of analysis. Every entry is marked “Not on file.”
- Reviews or testimonials. None are shown.
- Storage temperature, reconstitution, dosing, or human-use instructions. Those are omitted on purpose.
- Shipping rates, handling time, ship-from location, countries served, cold-chain claims, return window, and refund method. See the shipping page.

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

## Copy still marked placeholder

- Certificate of analysis panel on every product page.
- Documents table: “Not on file” for all 31 entries.
- Shipping page section “Owner must confirm before launch.”
- Inquiry form: sending is not connected.
- Checkout payment panel.

## Catalog carried over

Prices, pack rules, help topics, and research-use language match the preview storefront, including GHK-Cu 50 mg at $34 and the two-pack at $64 ($32 per vial).

Compound pages now add public identifiers only where a record was opened (PubChem, UniProt, or PubMed). Storage temperature and reconstitution volumes are unpublished. The label archive still could not be opened here, so no extra vial sizes were added.
