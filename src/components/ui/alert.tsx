import type { ComponentProps, ReactNode } from "react"
import { twMerge } from "tailwind-merge"

type AlertVariant = "info" | "success" | "warning" | "error"

interface AlertProps extends ComponentProps<"div"> {
  variant?: AlertVariant
  icon?: ReactNode
  title: string
  description?: string
}

const variantStyles: Record<AlertVariant, string> = {
  info: "bg-info text-info-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  error: "bg-error text-error-foreground",
}

function Alert({
  variant = "info",
  icon,
  title,
  description,
  className = "",
  ref,
  ...props
}: AlertProps) {
  return (
    <div
      ref={ref}
      role="alert"
      className={twMerge("flex gap-3 p-4", variantStyles[variant], className)}
      {...props}
    >
      {icon && <div className="shrink-0 [&_svg]:size-6">{icon}</div>}
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold">{title}</p>
        {description && <p className="text-sm">{description}</p>}
      </div>
    </div>
  )
}

export { Alert, type AlertProps }
