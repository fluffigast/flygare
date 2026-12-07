## Stack

Vite + React 19 + Tailwind 4 + pnpm. Node 22.

## Architecture

- Frontend: Azure Static Web Apps (free tier). Repo: `fluffigast/flygare`.
- CMS: Payload CMS on Azure Container App `flygare-cms`. Resource group and subscription set via GitHub Actions vars (`RESOURCE_GROUP`, `ACR_LOGIN_SERVER`).
- CMS DB: Postgres via `postgresAdapter` (`cms/src/payload.config.ts`), connection from `DATABASE_URL`. Persistent — survives container restarts and redeploys.
- SWA managed functions in `api/`:
  - `/api/smhi` — SMHI forecast proxy (CORS workaround), used by `src/utils/smhi-api.ts`.
  - `/api/wind` — wind aggregator (MEAC Hummeln live sensor, Skistar Åre scrape, SMHI forecast; per-source timeout + retry, cached 120s), used by `src/blocks/wind-widget/wind-widget.tsx`.
  - `/api/airspace` — R/D areas and AIP supplements from LFV DAIM (WFS) for Jämtland merged with the current NOTAM bulletin (`api/airspace/notam.js` parses the PIB PDF). GeoJSON with `source`/`kind` per feature and a `coverage` field. Used by the launch-site map and the XC planner.
  - `/api/pib?type=vfr24|99days` — proxy for LFV's PIB PDFs (aro.lfv.se has no CORS). Returns the PDF as base64 JSON; only fetches from `aro.lfv.se`. Used by the XC planner, which parses it client-side with pdf.js.
  - Local dev: `vite.config.ts` has an adapter that serves these four functions under `pnpm dev`. Add new functions there too.
- CI: GitHub Actions (`.github/workflows/ci.yml`) → SWA deploy (frontend + API) + Docker build → Payload migrations → ACR push → Container App update (CMS).

## Layout

- `MainLayout` wraps all routes except the start page: `Header` + `@container items-center` wrapper + `Footer`.
- Known deviation: `HomeView` is routed outside `MainLayout` (`src/main.tsx`) and renders its own `Header`/`Footer`. Leave as is unless explicitly asked.
- `--max-width-2xl: 80rem` override in `index.css` — `max-w-2xl` is intentionally wide.
- Views use `max-w-2xl` without `mx-auto` — centering comes from the layout wrapper.
- Gap on parent containers, not margins on children.
- Radix UI primitives for interactive elements.

## Design system

Source of truth is the design template in `docs/design-handoff/` (README "Design Tokens" + `flygare.html`). Decided 2026-12-06: where the template and `docs/design-spec.md` disagree, the template wins.

- Light, editorial look: white and `#fafbfc` surfaces, ink `#020618`/`#0f172b`, slate `#45556c`/`#62748e`/`#64758c`, hairlines `#e2e8f0`. One accent `#3774a3`, used sparingly (links, hover, active state). The only filled button style is the black pill ("Bli medlem", "Exportera").
- Type: Source Serif 4 for headings, italic eyebrows and leads; Karla for body, labels, buttons, tabs (14px, normal case); JetBrains Mono only for dates, times, numbers, coordinates and the template `.badge`.
- Functional colours only where they carry meaning: red for emergency numbers, template amber warning box (`.danger-card`), wind thresholds.
- No dark bands, textures, decorative numbering or shadows on cards; sharp corners.
- Dark mode exists (theme toggle) but is unfinished; the site starts in light mode.
- Utilities in `src/index.css` ("Mallens grundtanke"): `.badge`, `.danger-card`, `.section-index` (serif italic eyebrow), `.data-num`, `.link-sweep`, `[data-reveal]`/`[data-reveal-scroll]` (respect reduced motion). `.topo` and `.band-ink` are neutral leftovers — don't build new things on them.
- Every page header uses `PageHero` (`src/components/page-hero.tsx`: `eyebrow`, `title`, optional `lead`, `titleField`/`leadField` for CMS live preview, `children` for metadata). Only the start page has its own hero. Pages with an image or map band render it first, then `PageHero`.
- Heading levels: section `h2` 26/32px, card titles 22/26px.

## Components

- Single-purpose. One component, one job.
- Arrow functions. No class components.
- Images: `getPlaceholderImage(id)` for stable hash-mapped unsplash images (news). `getRandomPlaceholderImage()` for hero fallback. Launch sites use a labelled "Foto saknas" placeholder instead of stock photos.

## Styling

- Tailwind utilities. Inline `style` only for computed values.
- Responsive: mobile-first with md/lg breakpoints.
- Container queries: `@container` on layout wrapper, `@md` breakpoints in nav.

## CMS

- Frontend fetches from CMS at runtime. The code reads `VITE_PAYLOAD_URL` (`src/lib/cms.ts`); CI sets it from the GitHub var `VITE_CMS_URL`.
- Fallback to local data in `src/data/` only happens when the fetch throws (CMS unreachable / non-2xx). After the first failure the CMS is marked offline for the session. An empty collection from a reachable CMS is rendered as empty, not replaced by fallback.
- Hooks in `src/hooks/useCMS.ts`: `useCMSData` (generic, internal), one hook per collection/global, `useGlobalLivePreview` (live editing).
- Live Preview configured in `payload.config.ts` — CMS embeds frontend in iframe via `FRONTEND_URL`.
- `public/staticwebapp.config.json` allows the CMS domain in `frame-ancestors` (live preview) and `connect-src`. The CMS host is hardcoded there.
- Admin: `admin@flygare.nu`, created by the seed. Password set via `PAYLOAD_ADMIN_PASSWORD` env from CI.

### Seed and migrations

- Seed runs at container start, not at Docker build: `cms/start.sh` runs `src/seed/index.ts` (with `NODE_ENV=development`, so schema push is on), then starts the server. Set `SKIP_SEED=true` to skip.
- The seed exits immediately if `news` has any document. Editing `src/data/` or the seed file does not change an already seeded prod DB — edit in Payload admin instead.
- Migrations: CI runs `npm run migrate` against the prod DB inside the freshly built image, before pushing to ACR. A failing migration aborts the deploy.
- Manual seed scripts (run from `cms/` with `DATABASE_URL` set; idempotent, skip existing entries, never update):
  - `npm run seed:pptx-pages` (`src/scripts/seed-pptx-pages.ts`) — Pages subpages, Activities per type (Kalender/Klubbresor/Årsmöten) and Competitions with `slug`.
  - `npm run seed:photos-documents` (`src/scripts/seed-photos-documents.ts`) — empty Photos slots per year (2020–current) and Årsmöte document slots in Documents.

### Media

- `media` collection (`cms/src/collections/Media.ts`) stores files on local disk: `/app/media`, or `MEDIA_DIR` if set. No cloud storage adapter.
- Accepted mime types: `image/*` and `application/pdf`. Sharp sizes `thumbnail` (400×300) and `hero` (1600×900) only apply to images.
- Persistence in prod requires an Azure File mount on `/app/media`. No such mount is defined in this repo or CI — verify on the Container App.
- `serverURL` is not set, so Payload returns relative URLs (`/api/media/file/<name>`). Use `cmsMediaUrl(image.url)` from `src/lib/cms.ts` to prefix with the CMS base. CSP `img-src` in `public/staticwebapp.config.json` allows the CMS host.

### Launch sites

- Startplatser = CMS collection `launches` + `src/data/sites.ts`, merged by slug in `sites-view.tsx` and `sites-single-view.tsx`. CMS wins on slug collision; local-only slugs still render. Mapping in `src/lib/map-launch.ts` (`hasPosition()` guards missing/0,0 coordinates; CMS `type: "Landning"` → landing site).
- Coordinates: only Draklanda, Mörvikshummeln, Röda Rappet Väst and Kabinbanans topp are verified (OpenStreetMap `free_flying:site` objects, cited in `sites.ts`, `positionVerified: true`). The other five and all CMS positions are shown as "Position ej verifierad" on the map and in emergency info. SWEREF 99 TM is computed from WGS84 (`test/sites-sweref.test.ts`). The production CMS `launches` still holds the old placeholder coordinates — fix in Payload admin; never invent coordinates.
- Neither `launches` nor `other-sites` has an image field. Site cards and hero show a labelled "Foto saknas" placeholder until real club photos exist.

### Weather

- Weather links (`src/data/weather-links.ts`, `wind-widget.tsx`, CMS collection "Vädertjänster") point at Åreskutan/Åre: Yr/SMHI place id 2725406, Windguru 533632, Windy 63.431/13.093, Holfuy station 302 (Åreskutan) and 1230 (Draklanda). Check a new link's page title before adding it — earlier ids pointed at Borka/Hudiksvall and Almesjö/Hylte.
- Holfuy often returns `no_access` and is blocked by CORS; the start page hides "Vind nu" entirely when no station has data (`HolfuyWidget hideWhenUnavailable`). `/flyga-i-are/vader` still shows all sources with their status.
- Wind arrows everywhere point where the wind blows, with the "from" direction in text ("från SV").

### XC planner

- `/flyga-i-are/xc-planerare` (`src/views/flyga-i-are/xc-planerare-view.tsx`) embeds the standalone app `public/xc-planerare/` (`index.html` + `app.js` + `stack.js`, vanilla JS, ~500 KB incl. embedded data) in a same-origin iframe. Fullscreen: `/xc-planerare/index.html`.
- Self-hosted dependencies: site fonts in `fonts/`, pdf.js 3.11.174 and jsQR 1.4.0 in `vendor/` (licences alongside). No CDN.
- Data is fetched automatically — there are no file uploads: weather/elevation from Open-Meteo, thermal hotspots from kk7 (`thermal.kk7.ch/api/hotspots`, for the route bbox), airspace from the embedded Swedish airspace file plus `/api/airspace`, drone zones embedded (Transportstyrelsen ED-318), NOTAM via `/api/pib`. Routes can be loaded/shared as XCTrack task codes (`tools.xcontest.org/api/xctsk/load|save`) or QR; IGC tracks are dropped onto the map.
- The app is always light, follows the site's design system, and keeps all state in `localStorage` (`xcplan-local-1`).
- Wind is shown in m/s by default (`S.windUnit`, toggle m/s | km/h in the wind chip and under Väder & tid); calculations stay in km/h internally. Airspeed and ground speed are always km/h.

### CSP

`public/staticwebapp.config.json` sets CSP and Permissions-Policy for the whole site. Hosts beyond the CMS and map tiles exist for the XC planner: `img-src` OSM/Esri/kk7 tiles; `connect-src` `api.open-meteo.com`, `thermal.kk7.ch`, `tools.xcontest.org`, `api.holfuy.com`; `frame-src` `embed.windy.com`; `camera=(self)` for QR scanning. Changes need Alexander's approval. The local dev server does not apply these headers — verify CSP against a server that sends them.

## Tests

- Vitest (`pnpm test --run`): `src/**/*.test.ts` and `test/*.test.ts` — CMS helpers, NOTAM bulletin parser, PIB proxy, SWEREF/WGS84 consistency of `sites.ts`, `map-launch` mapping, SMHI forecast values (`test/fixtures/smhi-snow1g-are.json`), wind directions, linkify (tel/mailto/internal links on text pages), competition slugs. Mock only I/O (fetch).
- `test/e2e.test.ts` needs puppeteer, which isn't installed — known debt, expected to fail.
- Playwright specs in `e2e/` (`pnpm test:e2e`) need `npx playwright install`.

## Deploy

- Frontend: `pnpm run build` → `swa deploy ./dist --api-location ./api`
- CMS: Docker build → migrations → push to ACR → `az containerapp update` (image + env vars). Seed runs on container start.
- Secrets in GitHub: `SWA_DEPLOYMENT_TOKEN`, `DATABASE_URL`, `PAYLOAD_SECRET`, `PAYLOAD_ADMIN_PASSWORD`, `ACR_USERNAME`, `ACR_PASSWORD`, `AZURE_CREDENTIALS`.
- Vars in GitHub: `VITE_CMS_URL`, `ACR_LOGIN_SERVER`, `CONTAINER_APP_NAME`, `RESOURCE_GROUP`.

## Workflow

- One branch, one PR per step in `Utvecklingslista` (see go-live PDF / project docs). Branch name = the one in the list (`fix/cms-media`, `feat/safety-banner`, etc.).
- PR mot `main`. Aldrig direkt push till `main` — `main` deployar både SWA och Container App.
- Varje PR: tsc clean, `pnpm build` grön, `pnpm test` grön (e2e-testet som kräver puppeteer är känd skuld, får vara röd tills den fixas eller tas bort).
- Svenska i commit-meddelanden, PR-titel och PR-beskrivning. Ingen AI-attribution och inga promo-länkar i commits.
- `main` requires one approving review. The PR author can't approve their own PR, so merges are done by an admin or after review by another collaborator. PRs are squash-merged: a branch that keeps receiving commits after its PR was merged must be re-based on `main` (or the new commits cherry-picked) and opened as a new PR — otherwise they never reach `main`.
- Surgical edits. Rör bara filer som berör uppgiften. Inga drive-by-refactors, inga "städningar" utanför scope.
- Ändringar i `cms/` (schema, collections, globals) → migration krävs. Lämna över till Alexander innan merge, kör inte migrationer själv.
- `payload-types.ts` är genererad; vid schemaändring kör `npm run generate:types` i `cms/`. Flytta inte manuellt.
- Rör inte `api/wind`, `api/smhi`, `api/airspace`, `api/pib`, `.github/workflows/*`, `cms/start.sh`, `cms/Dockerfile` eller CSP i `public/staticwebapp.config.json` utan avstämning med Alexander.
- Secrets ligger i GitHub Actions. Lägg aldrig riktiga värden i repo eller `.env`-filer som checkas in.
- Live-URL:er finns bakom env (`VITE_PAYLOAD_URL`, `FRONTEND_URL`). Hårdkoda inte `cms.flygare.nu` eller SWA-hosten i källkoden utan att prata först.

## Stable version

- Tag `stable-demo-2026-05-11` — post-CMS design with live preview, SMHI proxy, compressed images.
- Tag `stable-nav-cms-2026-05-31` — PPTX-aligned nav, CMS collections, CMS-driven home page.
