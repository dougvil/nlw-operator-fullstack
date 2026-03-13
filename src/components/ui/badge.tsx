import { type HTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

type BadgeVariant = "secondary" | "success" | "warning" | "info";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  secondary: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-info text-info-foreground",
};

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = "secondary", className = "", ...props }, ref) => {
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
    );
  },
);

Badge.displayName = "Badge";

export { Badge, type BadgeProps };
