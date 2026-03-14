# UI Components — Padrão de Criação

## Diretório

Todos os componentes UI ficam em `src/components/ui/`. Cada componente em seu próprio arquivo (ex: `button.tsx`, `input.tsx`).

## Design System (Pencil)

Os componentes são baseados no design system definido no arquivo `.pen` (Pencil MCP). Ao criar um novo componente:

1. Use `mcp_pencil_get_editor_state` para listar os componentes reutilizáveis disponíveis.
2. Use `mcp_pencil_batch_get` para extrair as propriedades detalhadas (cores, tamanhos, padding, border-radius, tipografia).
3. Use `mcp_pencil_get_variables` para obter os tokens de design (CSS variables).

## Estrutura de um Componente

```tsx
import { type ComponentProps } from "react";

// 1. Tipos para variantes e tamanhos
type ComponentVariant = "default" | "secondary" | ...;
type ComponentSize = "default" | "lg";

// 2. Interface de props estendendo ComponentProps do elemento HTML nativo
//    (inclui `ref` automaticamente no React 19)
interface ComponentProps extends ComponentProps<"element"> {
  variant?: ComponentVariant;
  size?: ComponentSize;
}

// 3. Mapa de estilos Tailwind por variante
const variantStyles: Record<ComponentVariant, string> = {
  default: "...",
};

// 4. Mapa de estilos Tailwind por tamanho
const sizeStyles: Record<ComponentSize, string> = {
  default: "...",
};

// 5. Componente como função nomeada — ref é prop regular no React 19
//    Não é necessário forwardRef nem displayName
function Component({ variant = "default", size = "default", className = "", ref, ...props }: ComponentProps) {
  return (
    <element
      ref={ref}
      className={twMerge("base-styles", variantStyles[variant], sizeStyles[size], className)}
      {...props}
    />
  );
}

export { Component, type ComponentProps };
```

### Para wrappers de Radix UI

```tsx
import * as PrimitivePrimitive from "@radix-ui/react-...";
import { type ComponentProps } from "react";

function Component({
  className = "",
  ref,
  ...props
}: ComponentProps<typeof PrimitivePrimitive.Root>) {
  return (
    <PrimitivePrimitive.Root
      ref={ref}
      className={twMerge("classes", className)}
      {...props}
    />
  );
}

export { Component };
```

## Tokens de Design

Os tokens são definidos como CSS variables em `src/app/globals.css` e mapeados no `@theme inline` do Tailwind v4. Cores do Pencil:

- `--primary` / `--primary-foreground` — cor principal (laranja #FF8400)
- `--secondary` / `--secondary-foreground` — cor secundária
- `--destructive` — cor de ações destrutivas
- `--background` / `--foreground` — cores base
- `--border` — cor de bordas
- `--ring` — cor de foco

Suporte a dark mode via `@media (prefers-color-scheme: dark)`.

## Convenções

- Usar **Tailwind CSS v4** para estilização (classes utilitárias, sem CSS-in-JS).
- **React 19**: usar funções nomeadas com `ref` como prop regular — **não usar `forwardRef`**.
- Para elementos HTML nativos: `extends ComponentProps<"button">` (inclui `ref` automaticamente).
- Para wrappers Radix UI: `ComponentProps<typeof Primitive.X>` (substitui `ComponentPropsWithoutRef` + `React.ComponentRef`).
- **Não é necessário `displayName`** — funções nomeadas expõem `.name` automaticamente no DevTools.
- Exportar o componente e seu tipo de props.
- Usar `rounded-full` para `border-radius: pill` (999px).
- Variantes e tamanhos como objetos de mapeamento (`Record<Variant, string>`).
- Aceitar `className` para permitir customização externa.
- Usar **`twMerge`** de `tailwind-merge` para unir classes CSS (nunca template literals com `${className}`):
  ```tsx
  import { twMerge } from "tailwind-merge";
  // ...
  className={twMerge("base-classes", variantStyles[variant], sizeStyles[size], className)}
  ```

## Página de Showcase

Todos os componentes devem ter exemplos na página `/components` (`src/app/components/page.tsx`). Cada componente fica em uma `<section>` com título e exemplos de todas as variantes/tamanhos.
