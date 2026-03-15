# DB — Drizzle ORM e Schema

## Estrutura

```
src/db/
  index.ts       # db singleton (drizzle + postgres client)
  seed.ts        # script de seed para desenvolvimento
  schema/
    index.ts     # re-exporta todos os schemas
    submissions.ts
    issues.ts
    diffs.ts
```

O `db` singleton é criado uma vez e exportado de `index.ts`. Não instancie `drizzle()` em outros arquivos — importe sempre de `@/db`.

---

## Acesso ao DB via tRPC

O `db` é injetado no contexto tRPC em `src/trpc/init.ts`. Dentro de procedures, use `ctx.db`:

```ts
// ✅ correto — db via contexto
publicProcedure.query(async ({ ctx }) => {
  return ctx.db.select().from(submissions);
});

// ❌ errado — import direto nos routers
import { db } from "@/db";
```

---

## Convenções de Schema (Drizzle)

- Tabelas em `snake_case` (ex: `submissions`, `issues`, `diffs`)
- Colunas em `snake_case` (ex: `submission_id`, `line_count`, `created_at`)
- PKs sempre `uuid().defaultRandom().primaryKey()`
- FKs com `onDelete: "cascade"` quando o registro filho não faz sentido sem o pai
- Enums Postgres via `pgEnum` — definidos no mesmo arquivo da tabela que os usa

---

## Segurança: SQL Injection

O Drizzle usa prepared statements parametrizados por padrão. Os métodos do query builder (`.where()`, `.orderBy()`, `.limit()`, etc.) são seguros.

Ao usar o tag `sql` manualmente (necessário para funções agregadas, casts, etc.):

```ts
// ✅ Seguro — SQL estático, sem input do usuário
sql<number>`count(*)::int`;
sql<number>`coalesce(round(avg(${table.column})::numeric, 1), 0)::float8`
  //                         ^ Column object — resolvido em compile time, não é string de usuário

  // ✅ Seguro — valor de usuário via métodos Drizzle (parametrizado automaticamente)
  .where(eq(submissions.id, input.id))
  .limit(input.limit)
  .offset(input.offset);

// ❌ NUNCA — interpolação direta de input do usuário no template sql
sql`SELECT * FROM submissions WHERE id = '${input.id}'`; // SQL INJECTION
```

**Regra geral:** se o valor vier de `input` (request do usuário), nunca concatene diretamente no template `sql\`...\``. Passe pelo query builder do Drizzle ou como parâmetro binado.
