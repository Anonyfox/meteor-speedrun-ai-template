# meteor-speedrun-ai-template

Opinionated Meteor starter for building production apps fast. React 18, TypeScript, Atomic Design.

## Quick Start

```bash
meteor create --from https://github.com/Anonyfox/meteor-speedrun-ai-template myapp
cd myapp
meteor npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## Stack

- **Meteor 3.x** — Full-stack JS framework with reactivity baked in
- **React 18** — UI layer
- **TypeScript** — Strict mode enabled
- **Atomic Design** — See `docs/ATOMIC_DESIGN.md`

## Structure

```
client/          # Entry point
server/          # Server entry
imports/
├── api/         # Collections, methods, publications
└── ui/
    ├── components/
    │   └── molecules/   # Pure components + colocated tests
    └── pages/           # Smart containers
types/           # Custom type declarations
docs/            # Architecture docs
```

## Scripts

```bash
npm start           # Dev server
npm test            # Run all tests (types → lint → code)
npm run check       # Format + lint with auto-fix
```

## Testing

Tests are colocated with components (`*.test.tsx`). Three-stage pipeline:

| Command | What |
|---------|------|
| `npm run test:type` | TypeScript (`tsc --noEmit`) |
| `npm run test:lint` | Biome linting |
| `npm run test:code` | Mocha unit tests (SSR) |

`npm test` runs all three in sequence, fails fast on first error.

## Philosophy

- **Pages are smart** — hooks, state, data fetching
- **Everything else is pure** — props in, JSX out
- **Molecules own their interfaces** — no importing from `api/`
- **Bootstrap for atoms** — no custom button/input components

## SEO

Production-ready SEO out of the box:

- **Server-Side Rendering** — Full HTML on first response, not empty shells
- **Dynamic Meta Tags** — Per-page `<title>` and `<meta>` via `react-helmet-async`
- **Proper HTTP Status Codes** — Real 404/500 responses, not soft errors
- **Sitemap** — `/sitemap.xml` with static + dynamic URLs
- **Robots.txt** — `/robots.txt` with crawl rules

## Deployment

### MVP: One-Command VPS Deploy

Ship to any Ubuntu server (DigitalOcean, etc.) without build pipelines:

```bash
cp .env.deploy.example .env.deploy   # Add your server credentials
./scripts/deploy-mvp.sh              # Deploy
```

Handles Meteor installation, firewall, systemd service, and daily backups automatically. For CI/CD, set `DEPLOY_*` variables as GitHub repository secrets.

Trade-off: Runs `meteor` directly on server — higher memory, slower cold starts than bundled builds. Fine for MVPs and validation.

### Production: Galaxy

When traffic gets real, move to [Meteor Galaxy](https://www.meteor.com/cloud) — automatic scaling, monitoring, managed infrastructure, proper builds.

---

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor-EA4AAA?style=flat-square&logo=github&logoColor=white)](https://github.com/sponsors/Anonyfox)

**[Anonyfox](https://anonyfox.com)** • MIT • _Ship fast or die configuring._

</div>

