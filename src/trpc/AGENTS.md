# tRPC — Convenções e Padrões

## Estrutura de Arquivos

```
src/trpc/
  init.ts          # initTRPC + createTRPCContext (injeta db)
  query-client.ts  # makeQueryClient() — compartilhado por server.tsx e client.tsx
  client.tsx       # "use client" — TRPCReactProvider, useTRPC
  server.tsx       # "server-only" — trpc proxy, HydrateClient, prefetch, caller
  routers/
    _app.ts        # AppRouter raiz — merge de todos os routers aqui
    metrics.ts     # exemplo: router por domínio
```

---

## Regras Fundamentais

- **Todo procedure deve ter `.input(z.object({...}))`** com validação Zod — sem exceção
- `publicProcedure` é o único tipo de procedure no momento — autenticação é fora de escopo
- Erros de "não encontrado": usar `TRPCError` com `code: "NOT_FOUND"`
- Não usar `superjson` como transformer por ora — sem dependência extra

---

## Contexto e DB

`createTRPCContext` em `init.ts` injeta `db` (Drizzle) em todos os procedures. Acesse via `ctx.db` — nunca importe `db` diretamente dentro de um router.

```ts
// ✅ correto
export const myRouter = router({
  myQuery: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.select().from(myTable);
  }),
});

// ❌ errado — import direto do db no router
import { db } from "@/db";
```

---

## Adicionando um Novo Router

1. Crie `src/trpc/routers/<dominio>.ts` — exporte `<dominio>Router`
2. Registre em `src/trpc/routers/_app.ts`:
   ```ts
   export const appRouter = router({
     metrics: metricsRouter,
     submissions: submissionsRouter, // novo
   });
   ```
3. O tipo `AppRouter` é inferido automaticamente — não precisa atualizar manualmente

---

## Padrão: Server Component + Prefetch + Suspense

Esse é o padrão preferido para busca de dados em páginas Next.js.

```tsx
// src/app/minha-pagina/page.tsx  ← Server Component (sem "use client")
import { prefetch, trpc, HydrateClient } from "@/trpc/server";
import { Suspense } from "react";
import { MeuComponente } from "./_components/meu-componente";
import { MeuSkeleton } from "./_components/meu-skeleton";

export default function Page() {
  prefetch(trpc.meuRouter.minhaQuery.queryOptions());

  return (
    <HydrateClient>
      <Suspense fallback={<MeuSkeleton />}>
        <MeuComponente />
      </Suspense>
    </HydrateClient>
  );
}
```

```tsx
// src/app/minha-pagina/_components/meu-componente.tsx  ← Client Component
"use client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

export function MeuComponente() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.meuRouter.minhaQuery.queryOptions());
  return <div>{data.valor}</div>;
}
```

---

## Padrão: Dado Só no Servidor (sem hidratação)

Usar `caller` quando o dado é necessário apenas no servidor (ex: metadados, OG tags).

```tsx
import { caller } from "@/trpc/server";

export async function generateMetadata({ params }) {
  const data = await caller.submissions.getById({ id: params.id });
  return { title: `roast #${data.id}` };
}
```

> `caller` não armazena no QueryClient — os dados NÃO são hidratados ao cliente.

---

## Padrão: Queries Paralelas com Promise.all

Quando um procedure precisa executar **múltiplas queries independentes**, use `Promise.all` para rodá-las em paralelo e reduzir a latência total.

```ts
// ✅ correto — queries paralelas
const [rows, [countResult]] = await Promise.all([
  ctx.db.select({ ... }).from(submissions).orderBy(...).limit(3),
  ctx.db.select({ total: sql<number>`count(*)::int` }).from(submissions),
])

// ❌ evitar — queries sequenciais desnecessárias
const rows = await ctx.db.select(...).from(submissions).limit(3)
const [countResult] = await ctx.db.select({ total: sql`count(*)` }).from(submissions)
```

Aplique sempre que as queries não tiverem dependência entre si — o tempo total passa a ser o da query mais lenta, não a soma de todas.

---

## Segurança: SQL Injection

O Drizzle ORM é seguro por padrão pois usa prepared statements parametrizados. Porém, ao usar o tag `sql` manualmente:

```ts
// ✅ Seguro — referência a coluna resolvida em compile time
sql<number>`count(*)::int`;
sql<number>`avg(${submissions.score})::float8` // submissions.score é um Column object

  // ✅ Seguro — valor do usuário vai como parâmetro $1
  .where(eq(submissions.id, input.id))
  .limit(input.limit);

// ❌ NUNCA — concatenação de string de usuário direto no SQL
sql`SELECT * FROM table WHERE name = '${input.name}'`; // SQL INJECTION
```

**Regra:** valores vindos de `input` (request do usuário) nunca devem ser interpolados diretamente em template literals `sql`. Use os métodos do Drizzle (`.where()`, `.limit()`, `.offset()`) ou passe como parâmetro binado no `sql` tag.
