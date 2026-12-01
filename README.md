# Scent Avenue website

An Astro and TypeScript single-page website for Scent Avenue, Airport Road, Benin City, Nigeria.

## Run locally

1. Install dependencies with `npm install`.
2. Start the local development server with `npm run dev`.
3. Open the local URL printed by Astro (usually `http://localhost:4321`).

## Checks

- `npm run check` — Astro and TypeScript diagnostics.
- `npm run build` — production build.
- `npm test` — Playwright desktop/mobile smoke and axe accessibility checks.

## Owner-supplied integrations and content

- Set `sharedFormUrl` in `src/config/site.ts` after receiving the group's shared form URL.
- Add the exact Botpress Webchat embed code/configuration supplied by the Botpress workspace. See `docs/botpress-bot-brief.md`.
- The four AI-generated illustrative images are integrated in the hero, perfume oils, perfume sprays, and gift-box sections. They are clearly identified as illustrations and not confirmed business stock. See `public/images/README.md`.
- Confirm any product-specific scent descriptions, gift-box details, contact details, and any more precise address before publishing those details.
