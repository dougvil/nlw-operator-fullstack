import { type ButtonHTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

type IconButtonVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost";
type IconButtonSize = "default" | "lg";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const variantStyles: Record<IconButtonVariant, string> = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  destructive: "bg-destructive text-foreground hover:bg-destructive/90",
  outline:
    "bg-background text-foreground border border-border shadow-sm hover:bg-secondary/50",
  ghost: "text-foreground hover:bg-secondary/50",
};

const sizeStyles: Record<IconButtonSize, string> = {
  default: "size-10 [&_svg]:size-5",
  lg: "size-12 [&_svg]:size-6",
};

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    { variant = "default", size = "default", className = "", ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={twMerge(
          "inline-flex items-center justify-center rounded-full text-sm font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        {...props}
      />
    );
  },
);

IconButton.displayName = "IconButton";

export { IconButton, type IconButtonProps };
