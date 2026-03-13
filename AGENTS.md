# nlw-operator — Project Guidelines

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
    layout.tsx          # Root layout: fonts, metadata, <html>/<body>
    page.tsx            # Home page
    globals.css         # Tailwind v4 entry + all CSS design tokens
    components/
      page.tsx          # /components route — showcase for all UI components
  components/
    ui/                 # Reusable UI primitives (see AGENTS.md here)
```

- Path alias `@/*` maps to `src/*`
- Pages with state/interactivity use `"use client"`; no `import React` needed (`jsx: react-jsx`)

## Code Style (Biome)

- **Indent**: 2 spaces
- **Quotes**: double (`"`)
- **Semicolons**: omitted (`asNeeded`) — do NOT add trailing semicolons
- **Import order**: auto-organized by Biome

## UI Components

All components live in `src/components/ui/`. See [src/components/ui/AGENTS.md](src/components/ui/AGENTS.md) for the full component contract. Key rules:

- Always use `forwardRef`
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

## MCP Tools

- Use **MCP Pencil** (`mcp_pencil_*`) when creating/updating UI components — always extract tokens from the `.pen` design file
- Use **MCP Tailwind CSS** (`mcp_tailwindcss_*`) for Tailwind-related lookups
- Use **MCP Context7** (`mcp_context7_*`) for up-to-date Next.js, React, Radix UI docs
