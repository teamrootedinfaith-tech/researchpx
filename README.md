# ResearchPX

Laboratory catalog and checkout for ResearchPX. Compare research peptides, blends, and supplies, sign in, and place an order. Cards go through a Stripe adapter. Bank transfer and crypto are pending manual payments with an 8% merchandise discount.

Materials are for laboratory research only. They are not for human or veterinary use, diagnosis, treatment, or personal consumption.

## Run locally

```bash
npm install
npx prisma db push
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317). Copy `.env.example` to `.env` first. The local database is SQLite at `prisma/dev.db`.

Phone sign-in shows the code on screen until Twilio is configured. Card checkout stays unavailable until Stripe test keys are set. Bank transfer and crypto can still place a pending order.

## Deploy

This is a Next.js server app. Vercel can host it after `DATABASE_URL` points at a hosted Postgres database and `prisma/schema.prisma` uses `provider = "postgresql"`. The full account and env list is in [LAUNCH.md](LAUNCH.md).

## Before launch

Read [LAUNCH.md](LAUNCH.md). Do not publish invented lot numbers, purity figures, reviews, bank details, or wallet addresses.

Indexing is off until `readyForIndexing` is set in `src/config.ts`.
