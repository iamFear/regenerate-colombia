# Repository Guidelines

## Project Structure & Module Organization

This repository contains the Regenerate Colombia landing page built with Astro, TypeScript, and GSAP. `src/pages/index.astro` defines the page; `src/components/` holds shared markup; `src/data/site.ts` contains services, approximate COP prices, and FAQs. `src/scripts/main.ts` implements interactions. `src/styles/global.css` extends `styles/brand.css`. Optimized public assets live in `public/images/`; original supplied materials remain in `Regenerate_assets/`. Browser tests live in `tests/`.

## Build, Test, and Development Commands

Use Node 22.19+ (Node 24 recommended) and npm:

- `npm ci`: install locked dependencies.
- `npm run dev`: start Astro locally; use the URL reported in the terminal.
- `npm run build`: type-check and generate static output in `dist/`.
- `npm run preview -- --port 4322`: serve the production build.
- `npm test`: run Playwright desktop and mobile checks using installed Chrome.
- `npm run audit`: generate Lighthouse reports against port 4322; override with `AUDIT_URL`.

## Coding Style & Brand Guidelines

Use two-space indentation, TypeScript, semantic HTML, and descriptive kebab-case CSS classes. Preserve the brand primitives from `design.md` and the supplied logo artwork. The requested `gpt-taste` direction uses locally hosted Outfit, cinematic typography, and GSAP motion. Reuse semantic variables and maintain readable contrast. Preserve reduced-motion support and keyboard access. No formatter or linter is configured.

## Content & Configuration

Present Esther Gómez as a specialist in Epigenetics and Nutrigenomics, never as a physician. Do not claim the Epixlife report diagnoses, treats, cures, or prevents disease. Generated imagery is illustrative; never label it as Esther's portrait. Regenerate Colombia is a distributor of Epixlife and the site's goal is to sell the report: copy should invite visitors to get it, never present it as only something they already own, and never state it is an official/authorized distributor unless the owner confirms. Prices are explicitly approximate until replaced by the owner.

`PUBLIC_BOOKING_ENDPOINT` is intentionally unset. The site is production-ready: legal pages (`/privacidad`, `/terminos`, `/cookies`) are driven by `src/data/legal.ts`; never invent the owner's ID, address or phone, and never imply data delivery or a confirmed appointment that did not happen. Keep private credentials out of public variables. Update privacy information before enabling actual data collection; see `README.md`.

## Testing & Pull Requests

Use `*.spec.ts` for browser tests. Validate desktop/mobile layout, essential content, keyboard navigation, reduced motion, and honest form success/error states. Recheck Lighthouse after material performance changes. No coverage threshold or commit-history convention exists yet. Use imperative commit subjects, describe the user-visible change and validation, and include screenshots for visual updates.

## Subagentes y costo

Definidos en `.claude/agents/`. Enrutar cada tarea al modelo más barato que la resuelva: `explorador` y `verificador` (Haiku), `implementador` y `revisor` (Sonnet), `arquitecto` (Opus, solo decisiones difíciles o de riesgo alto). Tareas pequeñas se hacen directamente, sin subagentes; las independientes se lanzan en paralelo; si un agente falla dos veces, escalar al siguiente nivel.
