"use client"

import * as SwitchPrimitive from "@radix-ui/react-switch"
import type { ComponentProps, ReactNode } from "react"
import { twMerge } from "tailwind-merge"

interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  label?: ReactNode
}

function Switch({ label, className = "", id, ref, ...props }: SwitchProps) {
  return (
    <div className="flex items-center gap-3">
      <SwitchPrimitive.Root
        ref={ref}
        id={id}
        className={twMerge(
          "peer inline-flex h-6 w-8 shrink-0 cursor-pointer items-center rounded-full border border-border bg-background transition-colors data-[state=checked]:bg-foreground data-[state=checked]:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <SwitchPrimitive.Thumb className="pointer-events-none block size-4 rounded-full bg-foreground shadow-sm transition-transform data-[state=checked]:translate-x-3 data-[state=unchecked]:translate-x-0.5 data-[state=checked]:bg-background" />
      </SwitchPrimitive.Root>
      {label && (
        <label
          htmlFor={id}
          className="text-base text-foreground cursor-pointer"
        >
          {label}
        </label>
      )}
    </div>
  )
}

export { Switch, type SwitchProps }
