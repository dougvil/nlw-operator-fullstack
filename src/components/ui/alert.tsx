import { type HTMLAttributes, type ReactNode, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

type AlertVariant = "info" | "success" | "warning" | "error";

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  icon?: ReactNode;
  title: string;
  description?: string;
}

const variantStyles: Record<AlertVariant, string> = {
  info: "bg-info text-info-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  error: "bg-error text-error-foreground",
};

const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    { variant = "info", icon, title, description, className = "", ...props },
    ref,
  ) => {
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
    );
  },
);

Alert.displayName = "Alert";

export { Alert, type AlertProps };
