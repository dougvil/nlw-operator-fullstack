# Especificação: tRPC — Camada de API / Backend

> Baseado na documentação oficial do tRPC v11 com integração a React Server Components do Next.js App Router.
> Referências: https://trpc.io/docs/client/tanstack-react-query/server-components e https://trpc.io/docs/client/tanstack-react-query/setup

---

## Visão Geral

Adicionar o tRPC como camada de API type-safe entre o frontend e o banco de dados (Drizzle + PostgreSQL). A integração deve suportar tanto Server Components (prefetch via RSC) quanto Client Components (hooks `useQuery`/`useMutation`), aproveitando as capacidades de streaming do Next.js App Router.

Atualmente as páginas usam dados mockados estáticos. O tRPC irá substituir esses mocks por chamadas reais ao banco.

---

## Estrutura de Arquivos

### Novos arquivos

```
src/
  trpc/
    init.ts              # initTRPC + contexto com db
    query-client.ts      # factory do QueryClient (compartilhado server/client)
    client.tsx           # provider para Client Components (TRPCProvider, useTRPC)
    server.tsx           # caller para Server Components (trpc, HydrateClient, prefetch)
    routers/
      _app.ts            # AppRouter raiz (merge de todos os routers)
      submissions.ts     # router de submissions (create, getById)
      leaderboard.ts     # router do leaderboard (list)
  app/
    api/
      trpc/
        [trpc]/
          route.ts       # HTTP handler do tRPC (GET + POST)
```

### Arquivos alterados

- `src/app/layout.tsx` — montar o `TRPCReactProvider` no root layout
- `src/app/page.tsx` — substituir mock do leaderboard preview por dados reais (prefetch via Server Component ou hook)
- `src/app/leaderboard/page.tsx` — substituir entries mockadas por query real ao router `leaderboard.list`
- `src/app/roast/[id]/page.tsx` — substituir dados mockados por `submissions.getById`

---

## Detalhes de Implementação

### 1. Dependências

```bash
npm install @trpc/server @trpc/client @trpc/tanstack-react-query @tanstack/react-query zod server-only client-only
```

### 2. Contexto tRPC — `src/trpc/init.ts`

O contexto injeta a instância do `db` (Drizzle) em todos os procedures, evitando import direto dentro dos routers.

```ts
import { initTRPC } from "@trpc/server";
import { db } from "@/db";

export async function createTRPCContext() {
  return { db };
}

const t = initTRPC.context<typeof createTRPCContext>().create();

export const router = t.router;
export const publicProcedure = t.procedure;
```

### 3. QueryClient factory — `src/trpc/query-client.ts`

```ts
import {
  defaultShouldDehydrateQuery,
  QueryClient,
} from "@tanstack/react-query";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30 * 1000 },
      dehydrate: {
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
    },
  });
}
```

> `staleTime: 30s` evita refetch imediato no cliente após SSR.
> `shouldDehydrateQuery` com `status === "pending"` permite hidratar Promises ainda em voo (streaming).

### 4. Client Components — `src/trpc/client.tsx`

Exporta `TRPCProvider` (a ser montado no `layout.tsx`) e o hook `useTRPC` para uso em Client Components.

```tsx
"use client";

import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import { useState } from "react";
import { makeQueryClient } from "./query-client";
import type { AppRouter } from "./routers/_app";

export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

function getUrl() {
  const base = (() => {
    if (typeof window !== "undefined") return "";
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
    return "http://localhost:3000";
  })();
  return `${base}/api/trpc`;
}

export function TRPCReactProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  const [trpcClient] = useState(() =>
    createTRPCClient<AppRouter>({
      links: [httpBatchLink({ url: getUrl() })],
    }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
```

### 5. Server Components — `src/trpc/server.tsx`

Exporta o proxy `trpc` para prefetch em Server Components, além dos helpers `HydrateClient` e `prefetch`.

```tsx
import "server-only";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { cache } from "react";
import { createTRPCContext } from "./init";
import { makeQueryClient } from "./query-client";
import { appRouter } from "./routers/_app";
import type { TRPCQueryOptions } from "@trpc/tanstack-react-query";

export const getQueryClient = cache(makeQueryClient);

export const trpc = createTRPCOptionsProxy({
  ctx: createTRPCContext,
  router: appRouter,
  queryClient: getQueryClient,
});

// Chamada direta ao router sem cache — usar apenas quando o dado só é necessário no servidor
export const caller = appRouter.createCaller(createTRPCContext);

export function HydrateClient({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {children}
    </HydrationBoundary>
  );
}

export function prefetch<T extends ReturnType<TRPCQueryOptions<any>>>(
  queryOptions: T,
) {
  const queryClient = getQueryClient();
  if (queryOptions.queryKey[1]?.type === "infinite") {
    void queryClient.prefetchInfiniteQuery(queryOptions as any);
  } else {
    void queryClient.prefetchQuery(queryOptions);
  }
}
```

### 6. HTTP Handler — `src/app/api/trpc/[trpc]/route.ts`

```ts
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { createTRPCContext } from "@/trpc/init";
import { appRouter } from "@/trpc/routers/_app";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: createTRPCContext,
  });

export { handler as GET, handler as POST };
```

### 7. Routers

#### `src/trpc/routers/_app.ts`

```ts
import { router } from "../init";
import { leaderboardRouter } from "./leaderboard";
import { submissionsRouter } from "./submissions";

export const appRouter = router({
  submissions: submissionsRouter,
  leaderboard: leaderboardRouter,
});

export type AppRouter = typeof appRouter;
```

#### `src/trpc/routers/submissions.ts`

| Procedure | Tipo     | Input                                        | Output                                            |
| --------- | -------- | -------------------------------------------- | ------------------------------------------------- |
| `create`  | mutation | `{ code, language, line_count, roast_mode }` | submission + issues[] + diff (inseridos no banco) |
| `getById` | query    | `{ id: uuid }`                               | submission + issues[] + diff                      |

> A mutation `create` será responsável por chamar a IA (fora do escopo desta spec) e persistir o resultado. Por ora, deve receber o resultado da análise já processado como parte do input, ou delegar para um service interno.

```ts
import { z } from "zod";
import { eq } from "drizzle-orm";
import { router, publicProcedure } from "../init";
import { submissions, issues, diffs } from "@/db/schema";

export const submissionsRouter = router({
  create: publicProcedure
    .input(
      z.object({
        code: z.string().min(1),
        language: z.enum([
          "javascript",
          "typescript",
          "python",
          "rust",
          "go",
          "java",
          "sql",
          "html",
          "css",
          "json",
          "bash",
          "other",
        ]),
        line_count: z.number().int().positive(),
        roast_mode: z.boolean().default(false),
        score: z.number().min(0).max(10),
        verdict: z.enum([
          "catastrophic",
          "needs_serious_help",
          "needs_improvement",
          "acceptable",
          "clean_code",
        ]),
        roast_text: z.string(),
        issues: z.array(
          z.object({
            severity: z.enum(["critical", "warning", "good"]),
            title: z.string().max(120),
            description: z.string(),
            display_order: z.number().int(),
          }),
        ),
        diff: z.object({
          original_code: z.string(),
          improved_code: z.string(),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // inserir submission, issues e diff no banco
      // retornar { submission, issues, diff }
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      // buscar submission + issues + diff pelo id
      // lançar TRPCError NOT_FOUND se não existir
    }),
});
```

#### `src/trpc/routers/leaderboard.ts`

| Procedure | Tipo  | Input                 | Output                                                |
| --------- | ----- | --------------------- | ----------------------------------------------------- |
| `list`    | query | `{ limit?, offset? }` | submissions ordenadas por score ASC (piores primeiro) |

```ts
import { z } from "zod";
import { asc } from "drizzle-orm";
import { router, publicProcedure } from "../init";
import { submissions } from "@/db/schema";

export const leaderboardRouter = router({
  list: publicProcedure
    .input(
      z.object({
        limit: z.number().int().min(1).max(100).default(20),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      // buscar submissions ordenadas por score ASC com limit/offset
      // retornar array com rank calculado
    }),
});
```

### 8. Montagem do Provider no Layout — `src/app/layout.tsx`

```tsx
import { TRPCReactProvider } from "@/trpc/client";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </body>
    </html>
  );
}
```

---

## Padrões de Uso nas Páginas

### Server Component com prefetch (streaming)

```tsx
// src/app/leaderboard/page.tsx
import { prefetch, trpc, HydrateClient } from "@/trpc/server";

export default async function LeaderboardPage() {
  prefetch(trpc.leaderboard.list.queryOptions({ limit: 20 }));

  return (
    <HydrateClient>
      <LeaderboardList />
    </HydrateClient>
  );
}
```

```tsx
// src/app/leaderboard/leaderboard-list.tsx  (Client Component)
"use client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

export function LeaderboardList() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.leaderboard.list.queryOptions({ limit: 20 }),
  );
  // ...
}
```

### Server Component com dado necessário no servidor

```tsx
// src/app/roast/[id]/page.tsx
import { caller } from "@/trpc/server";

export default async function RoastPage({ params }) {
  const result = await caller.submissions.getById({ id: params.id });
  // dados disponíveis diretamente no servidor para metadata, OG etc.
}
```

---

## Regras e Convenções

- Todos os procedures são `publicProcedure` neste momento — autenticação é fora de escopo desta spec
- Validação de inputs via **Zod** obrigatório em todos os procedures
- Erros de "não encontrado" devem usar `TRPCError` com `code: "NOT_FOUND"`
- Não usar `superjson` como transformer por ora — evitar dependência extra; revisar se necessário
- Manter os routers coesos por domínio (`submissions`, `leaderboard`) — não criar um router genérico
- O arquivo `src/trpc/server.tsx` deve ter `import "server-only"` para garantir que não seja importado no cliente
- O arquivo `src/trpc/client.tsx` deve ter `"use client"` no topo
