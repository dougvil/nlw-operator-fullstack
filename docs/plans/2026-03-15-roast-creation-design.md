# Design: Roast Creation Feature

> Data: 2026-03-15
> Status: aprovado — aguardando implementação

---

## Visão Geral

Permitir que o usuário cole um trecho de código, escolha ativar ou não o roast mode, e receba uma análise gerada por IA com score, veredicto, comentário textual, lista de issues e diff com sugestão de melhoria.

---

## Decisões Técnicas

| Decisão            | Escolha                                | Motivo                                                           |
| ------------------ | -------------------------------------- | ---------------------------------------------------------------- |
| Provedor de IA     | **Google Gemini** (`gemini-2.0-flash`) | Structured output nativo via `responseJsonSchema`                |
| SDK                | `@google/genai`                        | Oficial Google, suporte a `responseMimeType: "application/json"` |
| Fluxo de navegação | Redirect imediato + polling            | Melhor UX — usuário não espera na home                           |
| Loading state      | Tela dedicada "roasting..."            | Clara e imersiva, alinhada com o tom da aplicação                |
| Chamadas à IA      | Uma única chamada com JSON estruturado | Simplicidade (YAGNI)                                             |
| Share roast        | **Não implementar** nesta feature      | Fora de escopo — feature futura                                  |

---

## Fluxo Completo

```
1. Usuário cola código no editor (home)
2. Configura roast_mode (switch já existente)
3. Clica "$ roast_my_code"
4. tRPC mutation submissions.create → salva no DB com status: "processing" → retorna id
5. router.push("/roast/<id>")  ← redirect imediato
6. Página /roast/[id] detecta status === "processing" → exibe <RoastProcessing />
7. RoastProcessing dispara Server Action analyzeSubmission(id) via useEffect
8. Server Action chama Gemini → salva resultado no DB → status: "done"
9. polling router.refresh() a cada 2s detecta mudança → página re-renderiza
10. status === "done" → resultado completo é exibido
```

---

## Schema: Alteração em `submissions`

Adicionar coluna `status` à tabela `submissions`:

```ts
// src/db/schema/submissions.ts
export const statusEnum = pgEnum("submission_status", [
  "processing",
  "done",
  "error",
])

// na tabela:
status: statusEnum("status").default("processing").notNull(),
```

Requer nova migration Drizzle.

---

## Camada de IA: `src/lib/ai/analyze.ts`

### Dependência

```bash
npm install @google/genai
```

### Variável de ambiente

```
GEMINI_API_KEY=...
```

### Interface de saída (Zod + responseJsonSchema)

```ts
const AnalysisSchema = z.object({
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
});
```

### System prompt (roast_mode: false)

> Você é um engenheiro de software sênior fazendo code review. Analise o código fornecido de forma técnica e objetiva.

### System prompt (roast_mode: true)

> Você é um engenheiro de software sênior extremamente sarcástico e impaciente, traumatizado por anos de manutenção de código legado. Analise o código com brutalidade cômica, como se fosse o pior código que já viu na sua vida — mesmo que seja razoável.

### Chamada Gemini

```ts
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "gemini-2.0-flash",
  contents: `${systemPrompt}\n\nLanguage: ${language}\n\nCode:\n${code}`,
  config: {
    responseMimeType: "application/json",
    responseJsonSchema: {
      /* shape do AnalysisSchema */
    },
  },
});

const raw = JSON.parse(response.text ?? "");
return AnalysisSchema.parse(raw); // lança se malformado
```

---

## Server Action: `src/app/actions/analyze-submission.ts`

```ts
"use server";

// 1. Busca submission do DB pelo id
// 2. Chama analyzeCode({ code, language, roast_mode })
// 3. Em uma transaction:
//    - Atualiza submissions: score, verdict, roast_text, status: "done"
//    - Insere registros em issues (um por item)
//    - Insere registro em diffs
// 4. Em caso de erro: atualiza status: "error"
```

---

## tRPC Router: `src/trpc/routers/submissions.ts`

### `submissions.create` (mutation)

Input (Zod):

```ts
z.object({
  code: z.string().min(1).max(5000),
  language: z.enum([
    /* languageEnum values */
  ]),
  roast_mode: z.boolean(),
});
```

Ação:

- Detecta `line_count` via `code.split("\n").length`
- Insere submission com `status: "processing"`, `score: "0"`, `verdict: "acceptable"`, `roast_text: ""`
- Retorna `{ id }`

### `submissions.getById` (query)

Input: `z.object({ id: z.string().uuid() })`

Retorna: submission + issues ordenados por `display_order` + diffs

Erro: `TRPCError({ code: "NOT_FOUND" })` se não encontrar

Adicionar ao `src/trpc/routers/_app.ts`:

```ts
submissions: submissionsRouter,
```

---

## Componentes: Páginas

### `HomeCodeSection` (atualizado)

- Adicionar `useMutation(trpc.submissions.create.mutationOptions(...))`
- `isPending` → botão desabilitado + label `"roasting..."`
- `onSuccess({ id })` → `router.push("/roast/" + id)`
- Language detection: usar `detectLanguage(code)` de `src/lib/code-editor/detect-language.ts`

### `/roast/[id]/page.tsx` (atualizado)

```
status === "processing" → <RoastProcessing id={id} />
status === "done"       → resultado completo (dados reais do DB)
status === "error"      → mensagem de erro
```

Busca via `caller.submissions.getById({ id })` no Server Component.

### `src/app/roast/[id]/_components/roast-processing.tsx` (novo)

- Client Component (`"use client"`)
- `useEffect` dispara `analyzeSubmission(id)` uma única vez
- Polling: `setInterval(() => router.refresh(), 2000)` — limpa ao desmontar
- UI: tela com animação de terminal, ex:
  ```
  $ analyzing code...
  > running shame detector...
  > calculating cringe score...
  ```

---

## Arquivos Modificados / Novos

| Arquivo                                                 | Tipo       | Descrição                            |
| ------------------------------------------------------- | ---------- | ------------------------------------ |
| `src/db/schema/submissions.ts`                          | modificado | + coluna `status` com enum           |
| `drizzle/migrations/XXXX_add_status_to_submissions.sql` | novo       | migration da coluna                  |
| `src/lib/ai/analyze.ts`                                 | novo       | wrapper Gemini com structured output |
| `src/app/actions/analyze-submission.ts`                 | novo       | Server Action de orquestração        |
| `src/trpc/routers/submissions.ts`                       | novo       | procedures `create` e `getById`      |
| `src/trpc/routers/_app.ts`                              | modificado | adiciona `submissionsRouter`         |
| `src/app/_components/home-code-section.tsx`             | modificado | mutation + redirect                  |
| `src/app/roast/[id]/page.tsx`                           | modificado | dados reais + branch por status      |
| `src/app/roast/[id]/_components/roast-processing.tsx`   | novo       | tela de loading                      |

---

## Fora de Escopo (esta feature)

- Share roast
- Histórico de roasts do usuário
- Autenticação
