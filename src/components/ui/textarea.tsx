import type { ComponentProps, ReactNode } from "react"
import { twMerge } from "tailwind-merge"

interface TextareaProps extends ComponentProps<"textarea"> {
  label?: ReactNode
}

function Textarea({ label, className = "", id, ref, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        className={twMerge(
          "min-h-20 w-full rounded-2xl border border-input bg-background px-4 py-2 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      />
    </div>
  )
}

export { Textarea, type TextareaProps }
