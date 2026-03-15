# `src/app/_components/` — Componentes Locais de Página

## O que vai aqui

Componentes usados **exclusivamente** na home page (`src/app/page.tsx`). Não são primitivos UI reutilizáveis — esses ficam em `src/components/ui/`.

Se um componente for necessário em mais de uma página, mova para `src/components/ui/` ou crie um diretório `_components/` dentro da rota específica.

---

## Convenção de Nomenclatura

Prefixe com o nome da página: `home-<descricao>.tsx`

```
home-code-section.tsx                  # partes interativas do editor
home-stats.tsx                         # métricas animadas (Client Component)
home-stats-skeleton.tsx                # skeleton para o Suspense fallback das métricas
home-shame-leaderboard.tsx             # leaderboard com dados reais (Client Component)
home-shame-leaderboard.skeleton.tsx    # skeleton para o Suspense fallback do leaderboard
```

---

## Padrão: Skeleton co-localizado com o componente (sem CLS)

**Regra:** cada componente que faz fetch deve ter um skeleton **no mesmo diretório**, com o sufixo `.skeleton.tsx`.

O skeleton deve:

1. **Replicar exatamente** a estrutura de layout do componente real — mesmas classes de dimensão, padding, gap.
2. **Substituir conteúdo dinâmico** por `<span className="inline-block h-X w-X animate-pulse rounded bg-border" />`.
3. **Manter conteúdo estático** (labels, cabeçalhos, links) inalterado quando possível — isso evita _layout shift_ nessas regiões.
4. **Não usar `"use client"`** — é puramente estático.

Isso garante que, durante o carregamento, o espaço na tela é idêntico ao que será preenchido, evitando [Cumulative Layout Shift (CLS)](https://web.dev/cls) nos Core Web Vitals.

```
src/app/_components/
  home-shame-leaderboard.tsx          ← componente real
  home-shame-leaderboard.skeleton.tsx ← skeleton co-localizado (mesma estrutura)
```

```tsx
// ✅ correto — skeleton co-localizado, mesma estrutura
// home-shame-leaderboard.skeleton.tsx
export function HomeShameLeaderboardSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      {" "}
      {/* mesmo gap do real */}
      <div className="flex items-center justify-between">
        {/* cabeçalho estático preservado — sem CLS */}
        ...
      </div>
      <div className="border border-border overflow-hidden">
        <div className="flex items-center gap-6 px-5 h-10 ...">
          {" "}
          {/* header idêntico */}
          ...
        </div>
        {[0, 1, 2].map(
          (
            i, // 3 linhas com mesmas dimensões que LeaderboardRow
          ) => (
            <div key={i} className="flex items-center gap-6 px-5 py-4 ...">
              <span className="w-10 shrink-0 inline-block h-3.5 rounded animate-pulse bg-border" />
              ...
            </div>
          ),
        )}
      </div>
    </section>
  );
}
```

---

## Padrão: Extração de Client Components

Quando uma página é Server Component mas precisa de estado/efeitos em partes dela, extraia essas partes para um Client Component aqui.

```
src/app/page.tsx              ← Server Component (sem "use client")
src/app/_components/
  home-code-section.tsx       ← "use client" — tem useState (code, roastMode)
  home-stats.tsx              ← "use client" — tem useSuspenseQuery + useState + useEffect
  home-stats-skeleton.tsx     ← neutro — apenas markup de loading
  home-shame-leaderboard.tsx             ← "use client" — useSuspenseQuery
  home-shame-leaderboard.skeleton.tsx    ← neutro — apenas markup de loading
```

O `page.tsx` importa os componentes locais e mantém a estrutura estática como Server Component.

---

## Padrão: Skeleton + Suspense

Toda seção que busca dados assíncronos deve ter um skeleton correspondente para o fallback do `<Suspense>`:

```tsx
// page.tsx
<Suspense fallback={<HomeStatsSkeleton />}>
  <HomeStats />
</Suspense>

<Suspense fallback={<HomeShameLeaderboardSkeleton />}>
  <HomeShameLeaderboard />
</Suspense>
```

O skeleton replica o layout visual com `animate-pulse` e as mesmas classes Tailwind de dimensão e espaçamento do componente real. Não precisa de `"use client"`.

---

## Padrão: Animated Numbers com NumberFlow

Para métricas e estatísticas que devem animar ao carregar, use `@number-flow/react`:

```tsx
"use client";
import NumberFlow from "@number-flow/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTRPC } from "@/trpc/client";

export function HomeStats() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.metrics.getHomeMetrics.queryOptions());

  const [total, setTotal] = useState(0);

  useEffect(() => {
    setTotal(data.total);
  }, [data.total]);

  return <NumberFlow value={total} />;
}
```

O `useState(0)` garante que o componente monta com zero e o `useEffect` dispara a animação do NumberFlow de 0 ao valor real após a hidratação.
