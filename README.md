# ResearchPX

Laboratory catalog for ResearchPX. Compare research peptides, blends, and supplies, then save a bag in the browser. Payments are not connected.

Materials are for laboratory research only. They are not for human or veterinary use, diagnosis, treatment, or personal consumption.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Static build

```bash
npm run build
```

The build checks that every catalog image exists, then writes a static site to `out/`. Serve that folder on any static host:

```bash
npx serve out
```

## Before launch

Read [LAUNCH.md](LAUNCH.md). It lists the placeholders the owner has to replace: support email, payment processor, shipping terms, and real certificates of analysis. Do not publish invented lot numbers, purity figures, or reviews.

Indexing is off until `readyForIndexing` is set in `src/config.ts`.
