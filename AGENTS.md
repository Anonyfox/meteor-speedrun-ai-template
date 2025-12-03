# AGENTS.md

AI agent instructions for this codebase. Compliance is mandatory.

## Project

Meteor 3.x + React 18 + TypeScript starter with SSR and Atomic Design.

## Commands

| Command | Purpose |
|---------|---------|
| `npm start` | Dev server on localhost:3000 |
| `npm test` | Full test suite (types → lint → code) |
| `npm run check` | Format + lint with auto-fix |
| `npm run test:code` | Unit tests only |

## Architecture

**Read `docs/ATOMIC_DESIGN.md` before writing UI code.**

### Component Hierarchy

| Layer | Location | Can Import | Hooks |
|-------|----------|------------|-------|
| Atoms | react-bootstrap | — | ❌ |
| Molecules | `ui/components/molecules/` | Atoms only | ❌ |
| Organisms | `ui/components/organisms/` | Atoms, Molecules, Organisms | ❌ |
| Templates | `ui/pages/*/templates/` | Atoms, Molecules, Organisms | ❌ |
| Pages | `ui/pages/*/Index.tsx` | Everything | ✅ |

### Key Rules

- **Pages only**: hooks, useState, useEffect, data fetching
- **Everything else**: pure components (props → JSX)
- **Molecules**: cannot use other molecules
- **Organisms**: can compose other organisms
- **Props interfaces**: define inline, never import from `api/`

## Do

- Match existing component patterns before writing new code
- Define props interfaces inline: `export interface IMyComponentProps { ... }`
- Use react-bootstrap for atoms (Button, Card, Form, etc.)
- Colocate tests: `Component.test.tsx` next to `Component.tsx`
- Use `async/await` over `.then()` chains

## Don't

- Add hooks to molecules, organisms, or templates
- Import types from `imports/api/` in UI components
- Create custom atom components — use react-bootstrap
- Hardcode colors — use Bootstrap variables
- Add dependencies without explicit approval

## Testing

- Pure components require colocated `*.test.tsx`
- Tests use SSR: `renderToStaticMarkup` + `node-html-parser`
- Run in `if (Meteor.isServer) { describe(...) }` blocks

## File Structure

```
imports/
├── api/           # Collections, methods, publications
└── ui/
    ├── components/
    │   ├── molecules/   # Small reusable pieces
    │   └── organisms/   # Page sections (NavBar, Footer, Hero)
    ├── hooks/           # Shared hooks (Pages only)
    └── pages/[feature]/
        ├── Index.tsx    # Smart container
        └── templates/   # Pure layout components
```

## Naming

- Components: `PascalCase.tsx`
- Props interface: `IComponentNameProps`
- Hooks: `useFeatureName.ts` exports `useFeatureName`
- Tests: `ComponentName.test.tsx`

