import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

interface ProgressProps extends ComponentProps<"div"> {
  value?: number
  max?: number
}

function Progress({
  value = 0,
  max = 100,
  className = "",
  ref,
  ...props
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={twMerge(
        "h-4 w-full overflow-hidden rounded-full bg-secondary",
        className,
      )}
      {...props}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

export { Progress, type ProgressProps }
