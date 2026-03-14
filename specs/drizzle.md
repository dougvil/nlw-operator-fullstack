# Especificação: Drizzle ORM + PostgreSQL (Docker Compose)

> Baseado no design `devroast.pen` e no `README.md` do projeto.

---

## Visão Geral

O DevRoast persiste submissões de código, os resultados da análise de IA (score, veredicto, roast text), os issues identificados por análise e os diffs gerados com sugestões de melhoria.

---

## Infraestrutura: Docker Compose

```yaml
# docker-compose.yml (a criar na raiz)
services:
  postgres:
    image: postgres:16-alpine
    container_name: devroast_db
    environment:
      POSTGRES_USER: devroast
      POSTGRES_PASSWORD: devroast
      POSTGRES_DB: devroast
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

Variáveis de ambiente (`.env.local`):

```
DATABASE_URL=postgresql://devroast:devroast@localhost:5432/devroast
```

---

## Estrutura de Arquivos (Drizzle)

```
src/
  db/
    index.ts          # conexão (drizzle + postgres-js)
    schema/
      index.ts        # re-exporta todos os schemas
      submissions.ts  # tabela submissions + enums globais
      issues.ts       # tabela issues
      diffs.ts        # tabela diffs
  drizzle.config.ts   # configuração do drizzle-kit (na raiz ou em src/)
drizzle/
  migrations/         # gerado pelo drizzle-kit
```

---

## Enums

### `language_enum`

Linguagens de programação suportadas pelo editor. Baseado nos valores vistos no design e no suporte do editor.

```ts
export const languageEnum = pgEnum("language", [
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
]);
```

### `verdict_enum`

Veredicto final da análise, mapeado por faixas de score (0–10).

| Score      | Verdict              | Cor no design   |
| ---------- | -------------------- | --------------- |
| 0.0 – 2.9  | `catastrophic`       | `$accent-red`   |
| 3.0 – 4.9  | `needs_serious_help` | `$accent-red`   |
| 5.0 – 6.9  | `needs_improvement`  | `$accent-amber` |
| 7.0 – 8.4  | `acceptable`         | `$accent-amber` |
| 8.5 – 10.0 | `clean_code`         | `$accent-green` |

```ts
export const verdictEnum = pgEnum("verdict", [
  "catastrophic",
  "needs_serious_help",
  "needs_improvement",
  "acceptable",
  "clean_code",
]);
```

### `issue_severity_enum`

Severidade de cada issue identificado na análise. Visível nos "Issue Cards" da tela de resultados.

```ts
export const issueSeverityEnum = pgEnum("issue_severity", [
  "critical", // ponto vermelho ($accent-red)
  "warning", // ponto amarelo ($accent-amber)
  "good", // ponto verde ($accent-green)
]);
```

---

## Tabelas

### `submissions`

Tabela central. Cada linha representa uma submissão de código avaliada pela IA.

```ts
export const submissions = pgTable("submissions", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull(),
  language: languageEnum("language").notNull(),
  line_count: integer("line_count").notNull(),
  roast_mode: boolean("roast_mode").default(false).notNull(),

  // resultado da análise
  score: numeric("score", { precision: 4, scale: 2 }).notNull(), // 0.00 – 10.00
  verdict: verdictEnum("verdict").notNull(),
  roast_text: text("roast_text").notNull(), // frase principal exibida no Score Hero

  created_at: timestamp("created_at").defaultNow().notNull(),
});
```

**Campos derivados do design:**

- `code` → bloco de código submetido pelo usuário (Code Editor)
- `language` → selecionado automaticamente (detect-language) ou manualmente
- `line_count` → exibido como "7 lines" no meta da tela de resultados e na leaderboard
- `roast_mode` → toggle "roast mode" na tela de input ("// maximum sarcasm enabled"); `true` = sarcasmo máximo, `false` = feedback técnico
- `score` → exibido no Score Ring (e.g., `3.5`)
- `verdict` → badge colorida (e.g., `"verdict: needs_serious_help"`)
- `roast_text` → citação exibida no Roast Summary (e.g., `"this code looks like it was written during a power outage..."`)

---

### `issues`

Issues identificados pela IA para cada submissão. Exibidos nos "Issue Cards" da Analysis Section (até 4 por submissão no design, 2 colunas × 2 linhas).

```ts
export const issues = pgTable("issues", {
  id: uuid("id").defaultRandom().primaryKey(),
  submission_id: uuid("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" }),
  severity: issueSeverityEnum("severity").notNull(),
  title: varchar("title", { length: 120 }).notNull(),
  description: text("description").notNull(),
  display_order: integer("display_order").notNull(), // ordena os cards (1–4)
});
```

**Campos derivados do design:**

- `severity` → dot colorido + label no topo do card (`critical`, `warning`, `good`)
- `title` → ex: `"using var instead of const/let"`
- `description` → ex: `"var is function-scoped and leads to hoisting bugs..."`
- `display_order` → posição do card no grid (linha 1 col 1 = 1, linha 2 col 2 = 4)

---

### `diffs`

Diff gerado pela IA mostrando o "antes/depois" do código. Exibido na Diff Section da tela de resultados.

```ts
export const diffs = pgTable("diffs", {
  id: uuid("id").defaultRandom().primaryKey(),
  submission_id: uuid("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" }),
  original_code: text("original_code").notNull(), // versão com problemas
  improved_code: text("improved_code").notNull(), // versão corrigida
});
```

**Campos derivados do design:**

- O diff header exibe `"your_code.ts → improved_code.ts"`
- Linhas removidas (vermelho `$accent-red`) = partes do `original_code`
- Linhas adicionadas (verde `$accent-green`) = partes do `improved_code`
- Relação 1:1 com `submissions` (um diff por submissão)

---

## Relacionamentos

```
submissions (1) ──< issues (N)
submissions (1) ──< diffs  (1)
```

---

## To-Dos de Implementação

### Setup

- [ ] Instalar dependências: `drizzle-orm`, `postgres`, `drizzle-kit`
- [ ] Criar `docker-compose.yml` na raiz do projeto
- [ ] Criar `.env.local` com `DATABASE_URL`
- [ ] Adicionar `.env.local` ao `.gitignore` (verificar se já está)
- [ ] Criar `drizzle.config.ts` apontando para `src/db/schema/index.ts`

### Schema

- [ ] Criar `src/db/schema/submissions.ts` com os enums (`language`, `verdict`, `issue_severity`) e a tabela `submissions`
- [ ] Criar `src/db/schema/issues.ts` com a tabela `issues`
- [ ] Criar `src/db/schema/diffs.ts` com a tabela `diffs`
- [ ] Criar `src/db/schema/index.ts` re-exportando todos os schemas e enums
- [ ] Criar `src/db/index.ts` com a conexão via `drizzle(postgres(process.env.DATABASE_URL!))`

### Migrations

- [ ] Rodar `npx drizzle-kit generate` para gerar a migration inicial
- [ ] Rodar `npx drizzle-kit migrate` (ou `push`) para aplicar no banco local

### Scripts `package.json`

- [ ] `"db:generate"`: `drizzle-kit generate`
- [ ] `"db:migrate"`: `drizzle-kit migrate`
- [ ] `"db:studio"`: `drizzle-kit studio`
- [ ] `"db:push"`: `drizzle-kit push` (para dev only)

### Queries (quando necessário)

- [ ] `insertSubmission(data)` — salva submissão + issues + diff em transação
- [ ] `getLeaderboard(limit, offset)` — busca todas as submissões ordenadas por `score ASC` (os piores primeiro)
- [ ] `getSubmissionById(id)` — busca submissão com issues e diff via JOIN
- [ ] `getLeaderboardStats()` — conta total de submissions e calcula `avg(score)`

---

## Notas Adicionais

- **Score é `numeric`, não `float`** — evita imprecisão de ponto flutuante. Usar `parseFloat` ao ler no TypeScript.
- **Leaderboard ordena por `score ASC`** — os menores scores ficam no topo (maior vergonha = maior rank).
- **`line_count`** pode ser calculado no frontend antes do envio (`code.split("\n").length`) em vez de ser computado no banco.
- Drizzle `relations()` pode ser definido em `src/db/schema/index.ts` para uso com queries relacionais.
