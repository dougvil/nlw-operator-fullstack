# `src/app/_components/` — Componentes Locais de Página

## O que vai aqui

Componentes usados **exclusivamente** na home page (`src/app/page.tsx`). Não são primitivos UI reutilizáveis — esses ficam em `src/components/ui/`.

Se um componente for necessário em mais de uma página, mova para `src/components/ui/` ou crie um diretório `_components/` dentro da rota específica.

---

## Convenção de Nomenclatura

Prefixe com o nome da página: `home-<descricao>.tsx`

```
home-code-section.tsx   # partes interativas do editor
home-stats.tsx          # métricas animadas (Client Component)
home-stats-skeleton.tsx # skeleton para o Suspense fallback das métricas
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
