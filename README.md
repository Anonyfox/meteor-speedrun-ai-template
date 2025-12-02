# meteor-speedrun-ai-template

Opinionated Meteor starter for building production apps fast. React 18, TypeScript, Atomic Design.

## Quick Start

```bash
meteor create --from https://github.com/Anonyfox/meteor-speedrun-ai-template myapp
cd myapp
meteor npm install
meteor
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
meteor              # Dev server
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

## Author

[@Anonyfox](https://github.com/Anonyfox) — [Atmosphere](https://atmospherejs.com/anonyfox)

## License

MIT

