# Atomic Design

UI components without structure become an unmaintainable mess. Atomic Design organizes them into layers: **Atoms → Molecules → Organisms → Templates → Pages**. Each layer only imports from layers **below**. Pure components take props, return JSX—no hooks, no side effects. Pages handle all "smart" stuff (hooks, data) and pass everything down via props.

> ⚠️ **MANDATORY**: All code must comply. No exceptions.

> 💡 **Before coding**: Find similar existing components. Match their patterns.

---

## Hierarchy & Composition

| Level         | What                          | Can Import                | Hooks | Tests |
| ------------- | ----------------------------- | ------------------------- | ----- | ----- |
| **Atoms**     | Primitives (buttons, inputs)  | Nothing (self-contained)  | ❌    | —     |
| **Molecules** | Small UI pieces               | Atoms only                | ❌    | ✅    |
| **Organisms** | Page sections                 | Atoms + Molecules + Organisms | ❌ | ✅    |
| **Templates** | Page layouts                  | Atoms + Molecules + Organisms | ❌ | ✅    |
| **Pages**     | Smart containers              | Everything + hooks + api/ | ✅    | ❌    |

### Key Distinctions

**Atoms**: Self-contained primitives. We use react-bootstrap (`Button`, `Badge`, `Card`, etc.).

**Molecules**: Reusable UI pieces combining atoms. **Cannot use other molecules.**
- ✅ `FeatureCard` — icon + title + description
- ✅ `AuthForm` — form with inputs and button
- ✅ `Breadcrumb` — list of link items

**Organisms**: **Semantic page sections**. Can compose atoms, molecules, AND other organisms.
- ✅ `NavBar` — the header section of a page
- ✅ `Footer` — the footer section of a page
- ✅ `Hero` — hero/banner section
- ✅ `DashboardSidebar` — sidebar navigation section

> 💡 **Test**: Can you point to it and say "that's the [header/footer/sidebar/hero]"? → **Organism**.
> Is it a generic reusable piece inside sections? → **Molecule**.

**Templates**: Compose organisms into complete page layouts. No logic, just structure.

**Pages**: Smart containers. All hooks, subscriptions, handlers live here. Render templates with props.

---

## Structure

```
imports/ui/
├── components/
│   ├── molecules/          # Small UI pieces (atoms only)
│   └── organisms/          # Page sections (atoms + molecules + organisms)
├── hooks/                  # Reusable hooks (Pages only)
└── pages/[feature]/
    ├── Index.tsx           # Smart container
    └── templates/          # Page layouts
```

---

## Rules

### Pure Components (Molecules, Organisms, Templates)

1. **Own interface** — Define props inline, never import from `api/`
2. **No hooks** — Zero `useState`, `useEffect`, `useNavigate`, etc.
3. **Props in, JSX out** — Deterministic rendering
4. **Colocated test** — `Component.test.tsx` next to `Component.tsx`

```typescript
// ✅ Correct
export interface IMyCardProps {
  title: string;
  onClick: () => void;
}
export const MyCard: React.FC<IMyCardProps> = ({ title, onClick }) => (...)

// ❌ Wrong — importing from api/
import type { IItem } from "../../../api/items";
```

### Pages (Smart Containers)

1. **All hooks here** — `useState`, `useSubscribe`, `useFind`, `useNavigate`
2. **All data fetching** — Subscriptions, method calls
3. **Render template** — Pass everything via props

```typescript
export const ItemsPage: React.FC = () => {
  const items = useFind(() => ItemsCollection.find({}));
  const handleDelete = (id: string) => Meteor.call("items.delete", id);
  return <ItemsTemplate items={items} onDelete={handleDelete} />;
};
```

### Hooks (`ui/hooks/`)

Reusable stateful logic. Only Pages import them.

```typescript
// hooks/useAuth.ts
export const useAuth = () => {
  const user = useTracker(() => Meteor.user());
  return { user, isLoggedIn: !!user };
};
```

**Rules:**
1. One hook per file — `useXyz.ts` exports `useXyz`
2. Only Pages import hooks
3. No `api/` imports in hooks

---

## Testing

Every pure component **must** have `Component.test.tsx`:

```typescript
import assert from "node:assert";
import { Meteor } from "meteor/meteor";
import { parse } from "node-html-parser";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";

const render = (c: React.ReactElement, loc = "/test") =>
  renderToStaticMarkup(<StaticRouter location={loc}>{c}</StaticRouter>);

if (Meteor.isServer) {
  describe("MyComponent", () => {
    it("renders empty state", () => { /* ... */ });
    it("renders single item", () => { /* ... */ });
    it("renders multiple items", () => { /* ... */ });
  });
}
```

---

## Quick Reference

| Question | Answer |
|----------|--------|
| Primitive element? | Use react-bootstrap (Atom) |
| Combines atoms into reusable piece? | `molecules/` |
| Semantic page section (header, footer, sidebar)? | `organisms/` |
| Composes organisms into layout? | `pages/[x]/templates/` |
| Has hooks or fetches data? | `pages/[x]/Index.tsx` |
| Can molecule X use molecule Y? | ❌ Never |
| Can organism X use organism Y? | ✅ Yes |
