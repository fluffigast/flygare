# flygare.nu

Webbplats för Åre Skärm- och Drakflygklubb. Vite + React 19 + Tailwind 4 på Azure Static Web Apps, med Payload CMS (Postgres) på Azure Container Apps.

- **Styr-filer**: [`AGENTS.md`](./AGENTS.md) (stack, arkitektur, designsystem, workflow), [`CLAUDE.md`](./CLAUDE.md) (regler för AI-sessioner).
- **Design**: mallen i [`docs/design-handoff/`](./docs/design-handoff/README.md) är facit (beslut 2026-12-06); [`docs/design-spec.md`](./docs/design-spec.md) är äldre och gäller där mallen inte säger något.
- **Driftsplan**: [`docs/cutover-runbook.md`](./docs/cutover-runbook.md).
- **Alla uppgifter**: Utvecklingslista (se go-live-PDF — en branch, en PR per steg).

## Kom igång

Krav: Node 22, pnpm 10 (som i CI), Docker (för Postgres lokalt).

```bash
# 1. Klona och installera
git clone https://github.com/fluffigast/flygare.git
cd flygare
pnpm install
cd cms && npm install && cd ..

# 2. Starta Postgres lokalt
docker run -d --name flygare-pg -p 5432:5432 \
  -e POSTGRES_PASSWORD=flygare -e POSTGRES_DB=flygare \
  postgres:16

# 3. Kopiera env-filer
cp .env.example .env.local
cp cms/.env.example cms/.env

# 4. Kör CMS (port 3001) — seeden skapar admin@flygare.nu / change-me
cd cms && npm run dev

# 5. I ett nytt fönster: kör frontend (port 5173)
pnpm dev
```

Admin: http://localhost:3001/admin · frontend: http://localhost:5173

## Verifiera innan PR

```bash
pnpm exec tsc --noEmit   # tyst
pnpm build               # grön
pnpm test --run          # unit tests gröna (test/e2e.test.ts kräver puppeteer — känd skuld, strunta i)
```

## Branch- och PR-flöde

- En branch per steg i Utvecklingslistan. Branch-namn från listan (`feat/safety-banner`, `fix/desktop-navigation`, …).
- PR mot `main`. Pusha aldrig direkt till `main` — det deployar.
- `main` kräver en godkänd review; den som skapat PR:en kan inte godkänna den själv. PR:er squash-mergas — fortsätter du committa på en branch efter merge måste de nya commitarna in i en ny PR från `main`.
- CSP i `public/staticwebapp.config.json` och `api/*` ändras bara efter avstämning med Alexander.
- Svenska i commit-meddelande, PR-titel och PR-beskrivning. Ingen AI-attribution.
- Ändringar i `cms/` (schema, collections, globals) kräver migration — stäm av med Alexander före merge.

## Vanliga script

| | |
|---|---|
| `pnpm dev` | frontend på 5173 |
| `pnpm build` | prod-bygge |
| `pnpm test --run` | unit tests |
| `pnpm test:e2e` | Playwright-specar i `e2e/` (kräver `npx playwright install`) |
| `cd cms && npm run dev` | CMS på 3001 |
| `cd cms && npm run generate:types` | regenerera `payload-types.ts` efter schemaändring |
| `cd cms && npm run migrate:create` | ny migration |

## Arkitektur i korthet

- **Frontend**: Vite + React 19 + Tailwind 4, deploy till SWA via GitHub Actions.
- **CMS**: Payload 3 (Next.js app) på Container Apps, Postgres som DB. Seed körs vid containerstart.
- **SWA Functions**: `api/wind` (MEAC + SMHI + Skistar, cached), `api/smhi` (forecast-proxy), `api/airspace` (LFV R/D-områden + NOTAM för Jämtland), `api/pib` (proxy för LFV:s PIB-bulletiner). Lokalt serveras de av en adapter i `vite.config.ts`.
- **XC-planerare**: `/flyga-i-are/xc-planerare` bäddar in den fristående appen i `public/xc-planerare/`. Underlaget hämtas automatiskt (Open-Meteo, kk7, LFV via `api/airspace` och `api/pib`, XCTrack-koder via XContest); inga uppladdningar. Se `AGENTS.md`.
- **Startplatser**: bara fyra positioner är verifierade (OpenStreetMap); övriga visas som "ej verifierad". CMS-samlingen `launches` vinner över lokal data och har fortfarande gamla koordinater — rätta i Payload.
- **Media**: lokal disk `/app/media` på Container App — Azure File-mount krävs i prod.

Mer: `AGENTS.md`.
