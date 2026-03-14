import type { ComponentProps, ReactNode } from "react"
import { twMerge } from "tailwind-merge"

interface InputProps extends ComponentProps<"input"> {
  label?: ReactNode
}

function Input({ label, className = "", id, ref, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={twMerge(
          "h-10 w-full rounded-full border border-input bg-background px-4 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  )
}

export { Input, type InputProps }
