import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

function Card({ className = "", ref, ...props }: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      className={twMerge(
        "rounded-none border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className = "", ref, ...props }: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      className={twMerge(
        "flex flex-col justify-center border-b border-border p-6",
        className,
      )}
      {...props}
    />
  )
}

function CardContent({ className = "", ref, ...props }: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      className={twMerge("flex flex-col gap-2 p-6", className)}
      {...props}
    />
  )
}

function CardActions({ className = "", ref, ...props }: ComponentProps<"div">) {
  return (
    <div
      ref={ref}
      className={twMerge("flex items-center gap-2 p-6", className)}
      {...props}
    />
  )
}

export { Card, CardActions, CardContent, CardHeader }
