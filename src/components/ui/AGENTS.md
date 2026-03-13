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
import { type HTMLAttributes, forwardRef } from "react";

// 1. Tipos para variantes e tamanhos
type ComponentVariant = "default" | "secondary" | ...;
type ComponentSize = "default" | "lg";

// 2. Interface de props estendendo atributos HTML nativos
interface ComponentProps extends HTMLAttributes<HTMLElement> {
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

// 5. Componente com forwardRef
const Component = forwardRef<HTMLElement, ComponentProps>(
  ({ variant = "default", size = "default", className = "", ...props }, ref) => {
    return (
      <element
        ref={ref}
        className={`base-styles ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        {...props}
      />
    );
  },
);

Component.displayName = "Component";

export { Component, type ComponentProps };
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
- Usar `forwardRef` para permitir refs externas.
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
