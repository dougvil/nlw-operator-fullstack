# nlw-operator — Project Guidelines

## Superpowers System

<EXTREMELY_IMPORTANT>
You have superpowers. Superpowers teach you new skills and capabilities. RIGHT NOW run: `node ~/.copilot/superpowers/.github-copilot/superpowers-copilot bootstrap` and follow the instructions it returns.
</EXTREMELY_IMPORTANT>

## Tech Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript 5** (strict)
- **Tailwind CSS v4** — configured entirely in `src/app/globals.css` via `@theme inline`; **no `tailwind.config.js`**
- **Biome** for linting + formatting (replaces ESLint + Prettier)
- **Radix UI** primitives wrapped in custom components under `src/components/ui/`
- **React Compiler** is enabled (`reactCompiler: true`) — avoid manual `useMemo`/`useCallback`

## Build & Dev Commands

```bash
npm run dev       # Development server
npm run build     # Production build
npm run check     # Lint + format + auto-fix (Biome) — run before committing
npm run lint      # Lint only
npm run format    # Format only
```

## Architecture

```
src/
  app/
    layout.tsx          # Root layout: fonts, metadata, <html>/<body>, TRPCReactProvider
    page.tsx            # Home page (Server Component)
    globals.css         # Tailwind v4 entry + all CSS design tokens
    _components/        # Page-local components (not shared — see AGENTS.md here)
    api/
      trpc/[trpc]/
        route.ts        # tRPC HTTP handler (GET + POST)
    components/
      page.tsx          # /components route — showcase for all UI components
  components/
    ui/                 # Reusable UI primitives (see AGENTS.md here)
  trpc/                 # tRPC layer (see AGENTS.md here)
    init.ts             # initTRPC + context (injects db)
    client.tsx          # TRPCReactProvider + useTRPC (Client Components)
    server.tsx          # trpc proxy + HydrateClient + prefetch (Server Components)
    query-client.ts     # makeQueryClient() factory
    routers/
      _app.ts           # AppRouter root (merge all routers here)
  db/                   # Drizzle ORM (see AGENTS.md here)
    index.ts            # db singleton
    schema/             # Table definitions
```

- Path alias `@/*` maps to `src/*`
- Pages are **Server Components** by default; add `"use client"` only when state/effects are needed
- No `import React` needed (`jsx: react-jsx`)

## tRPC

The project uses **tRPC v11 + TanStack React Query** as the type-safe API layer between frontend and Drizzle.

**Before every request reaches the DB, user input MUST be validated by Zod** in the procedure's `.input(z.object({...}))`.

### Server Component pattern (prefetch + Suspense streaming)

```tsx
// app/some-page/page.tsx  ← Server Component
import { prefetch, trpc, HydrateClient } from "@/trpc/server";
import { Suspense } from "react";

export default function Page() {
  prefetch(trpc.router.procedure.queryOptions());
  return (
    <HydrateClient>
      <Suspense fallback={<MySkeleton />}>
        <MyClientComponent />
      </Suspense>
    </HydrateClient>
  );
}
```

```tsx
// app/some-page/my-client-component.tsx  ← Client Component
"use client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

export function MyClientComponent() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.router.procedure.queryOptions());
  // ...
}
```

### Direct server-only data (no client hydration needed)

```tsx
import { caller } from "@/trpc/server";

export default async function Page() {
  const data = await caller.router.procedure();
  // data is available only on the server (e.g. for metadata/OG)
}
```

### Adding a new router

1. Create `src/trpc/routers/<domain>.ts` — export `<domain>Router`
2. Add it to `src/trpc/routers/_app.ts` under `appRouter`
3. All procedures must use Zod `.input()` validation
4. Use `TRPCError` with `code: "NOT_FOUND"` for missing resources

See [src/trpc/AGENTS.md](src/trpc/AGENTS.md) for full tRPC conventions.

## Animated Numbers

Use **`@number-flow/react`** (`<NumberFlow value={n} />`) for any metric/statistic display that should animate when the value changes. Pattern: initialize `useState(0)`, update in `useEffect` after data loads — this triggers the animation from 0 to the real value.

## Skeleton Components (No Layout Shift)

Every component that fetches async data **must have a co-located skeleton file** to use as the `<Suspense>` fallback. This is critical for preventing [CLS (Cumulative Layout Shift)](https://web.dev/cls) in Core Web Vitals.

**Convention:** create `<component-name>.skeleton.tsx` in the **same directory** as the component it mirrors.

```
src/app/_components/
  home-shame-leaderboard.tsx          ← real component
  home-shame-leaderboard.skeleton.tsx ← skeleton (same directory)
```

The skeleton must:

- **Replicate the layout structure exactly** — same container classes, gap, padding, height
- **Replace dynamic content** with `<span className="inline-block h-X w-X animate-pulse rounded bg-border" />`
- **Preserve static content** (headings, labels, links) unchanged when layout permits
- **Not use `"use client"`** — purely static markup

Example usage in a Server Component page:

```tsx
<Suspense fallback={<HomeShameLeaderboardSkeleton />}>
  <HomeShameLeaderboard />
</Suspense>
```

## Code Style (Biome)

- **Indent**: 2 spaces
- **Quotes**: double (`"`)
- **Semicolons**: omitted (`asNeeded`) — do NOT add trailing semicolons
- **Import order**: auto-organized by Biome

## UI Components

All components live in `src/components/ui/`. See [src/components/ui/AGENTS.md](src/components/ui/AGENTS.md) for the full component contract. Key rules:

- Use named functions with `ref` as a regular prop (React 19) — **do not use `forwardRef`**; `displayName` is not needed
- Use `twMerge` from `tailwind-merge` for class merging — never raw template literals
- Export named (`export { Component, type ComponentProps }`) — no default exports
- Every new component must have examples in the showcase at `src/app/components/page.tsx`
- Don't use Radix UI primitives directly in pages — use the wrappers in `src/components/ui/`

## Design Tokens (Tailwind v4)

All tokens are CSS variables in `globals.css`, mapped to Tailwind utilities via `@theme inline`:

| Token                           | Value                      | Tailwind class               |
| ------------------------------- | -------------------------- | ---------------------------- |
| `--primary`                     | `#ff8400` (orange)         | `bg-primary`, `text-primary` |
| `--background`                  | `#f2f3f0` / `#111111` dark | `bg-background`              |
| `--foreground`                  | `#111111` / `#ffffff` dark | `text-foreground`            |
| `--accent-green/amber/red/cyan` | semantic accents           | `bg-accent-green`, etc.      |
| `--border`                      | `#cbccc9` / `#2e2e2e` dark | `border-border`              |
| `--muted-foreground`            | `#666666`                  | `text-muted-foreground`      |

Dark mode is controlled via `@media (prefers-color-scheme: dark)`. Use design tokens — avoid hardcoded hex values.

## Git Commits

Always use **Conventional Commits** pattern: `<type>(<scope>): <description>`

| Type       | When to use                                            |
| ---------- | ------------------------------------------------------ |
| `feat`     | New feature for the user                               |
| `fix`      | Bug fix                                                |
| `docs`     | Documentation changes only                             |
| `style`    | Formatting, missing semicolons, etc. (no logic change) |
| `refactor` | Code restructuring without feature/fix                 |
| `chore`    | Build process, tooling, dependencies, config           |
| `test`     | Adding or updating tests                               |
| `perf`     | Performance improvements                               |

Examples:

```
feat(leaderboard): add pagination to shame ranking
fix(score-ring): correct arc calculation for score 0
docs(agents): add conventional commits pattern to project guidelines
docs: add project description to README
chore: initial project setup
refactor(ui): migrate button variants to record map
```

- Scope is optional but recommended for component/area changes
- Use scope `agents` when updating any `AGENTS.md` file (root or subfolder)
- Description in lowercase, imperative mood, no period at end
- Body (optional): bullet list of what changed, one blank line after subject

## MCP Tools

- Use **MCP Pencil** (`mcp_pencil_*`) when creating/updating UI components — always extract tokens from the `.pen` design file
- Use **MCP Tailwind CSS** (`mcp_tailwindcss_*`) for Tailwind-related lookups
- Use **MCP Context7** (`mcp_context7_*`) for up-to-date Next.js, React, Radix UI, tRPC docs
