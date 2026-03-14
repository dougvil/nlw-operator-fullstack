import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

type BadgeVariant = "secondary" | "success" | "warning" | "info"

interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant
}

const variantStyles: Record<BadgeVariant, string> = {
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-info text-info-foreground",
}

function Badge({
  variant = "secondary",
  className = "",
  ref,
  ...props
}: BadgeProps) {
  return (
    <span
      ref={ref}
      className={twMerge(
        "inline-flex items-center gap-1 rounded-full px-2 py-2 font-mono text-sm leading-none",
        variantStyles[variant],
        className,
      )}
      {...props}
    />
  )
}

export { Badge, type BadgeProps }
