# Roast OG Image — Design Plan

**Date:** 2026-03-15  
**Feature:** Automatic OpenGraph image for shareable roast result links  
**Library:** `@takumi-rs/image-response` (Takumi)

---

## Overview

When a roast result link is shared (e.g. on X/Twitter, Discord, WhatsApp), the embed will display a dynamically generated OpenGraph image showing the roast score, verdict, language, line count, and a snippet of the roast text.

---

## Architecture

Three parts:

1. **API route** `src/app/api/og/[id]/route.tsx`  
   Fetches submission data and returns a WebP image via Takumi's `ImageResponse`.

2. **OG image component** (`RoastOgImage`) defined inside the route file  
   Self-contained JSX using `tw` props (Tailwind-compatible). No shared UI components — renders outside the DOM.

3. **Dynamic metadata** in `src/app/roast/[id]/page.tsx`  
   Replace the static `export const metadata` with `export async function generateMetadata` that injects `openGraph.images` pointing to `/api/og/{id}`.

4. **`next.config.ts` update**  
   Add `serverExternalPackages: ["@takumi-rs/core"]` to prevent Next.js from bundling the native binary.

---

## Visual Design

- **Dimensions:** 1200 × 630px
- **Theme:** Dark — background `#111111`
- **Font:** Geist Mono (Takumi built-in)
- **Layout:** single centered column, top-to-bottom

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                       devroast                              │  ← #ff8400 (primary), Geist Mono
│                                                             │
│                    [ScoreRing SVG]                          │  ← SVG inline ~160px, gradient green→amber
│                       42.5/10                               │  ← text-6xl white + "/10" muted
│                                                             │
│              ● verdict: needs_serious_help                  │  ← dot + text colored by verdict severity
│                                                             │
│           typescript  ·  87 lines                           │  ← #666666, separator ·
│                                                             │
│     "seu código parece que foi escrito às 3am com           │  ← italic, #aaaaaa, max 2 lines (~120 chars)
│      uma mão só e olhos fechados..."                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Color tokens (dark theme)

| Element                                           | Color                 |
| ------------------------------------------------- | --------------------- |
| Background                                        | `#111111`             |
| Branding `devroast`                               | `#ff8400`             |
| Score number                                      | `#ffffff`             |
| Verdict: critical/catastrophic/needs_serious_help | `#ef4444`             |
| Verdict: warning/needs_improvement/acceptable     | `#f59e0b`             |
| Verdict: good/clean_code                          | `#10b981`             |
| Language + line count                             | `#666666`             |
| Roast text snippet                                | `#aaaaaa`             |
| ScoreRing track                                   | `#2e2e2e`             |
| ScoreRing arc gradient                            | `#10b981` → `#f59e0b` |

---

## ScoreRing (SVG inline)

Replication of `src/components/ui/score-ring.tsx` as raw SVG inside the JSX:

- Size: 160px
- `strokeWidth`: 4
- Arc uses `strokeDasharray` / `strokeDashoffset` based on `score / 10`
- Gradient: `linearGradient` from `#10b981` to `#f59e0b`
- Track: `stroke="#2e2e2e"`
- Rotated −90deg via `transform="rotate(-90, 80, 80)"`

---

## Data Flow

```
GET /api/og/[id]
  → validate UUID with Zod (400 if invalid)
  → caller.submissions.getById({ id })
  → 404 if not found
  → build RoastOgImage JSX with submission data
  → return ImageResponse(JSX, { width: 1200, height: 630, format: "webp" })
```

---

## Edge Cases

| Scenario                      | Behavior                                               |
| ----------------------------- | ------------------------------------------------------ |
| `id` not a valid UUID         | Return `new Response("Bad Request", { status: 400 })`  |
| Submission not found          | Return `new Response("Not Found", { status: 404 })`    |
| Submission still `processing` | Return image with branding only + "processing..." text |
| `roast_text` too long         | Truncate to 120 chars + `"…"` before passing to JSX    |

---

## Dynamic Metadata (`generateMetadata`)

```ts
export async function generateMetadata({ params }) {
  const { id } = await params;
  // graceful fallback if not found
  const { submission } = await caller.submissions.getById({ id });
  return {
    title: `score ${submission.score}/10 | devroast`,
    description: submission.roast_text.slice(0, 160),
    openGraph: {
      images: [{ url: `/api/og/${id}`, width: 1200, height: 630 }],
    },
  };
}
```

---

## Files Changed

| File                            | Change                                                |
| ------------------------------- | ----------------------------------------------------- |
| `next.config.ts`                | Add `serverExternalPackages: ["@takumi-rs/core"]`     |
| `src/app/roast/[id]/page.tsx`   | Replace static `metadata` with `generateMetadata`     |
| `src/app/api/og/[id]/route.tsx` | **New** — OG image handler + `RoastOgImage` component |
| `package.json`                  | Add `@takumi-rs/image-response` dependency            |

---

## Dependencies

```bash
npm i @takumi-rs/image-response
```
