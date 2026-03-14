import type { ComponentProps, Ref } from "react"
import { twMerge } from "tailwind-merge"

interface AvatarProps {
  ref?: Ref<HTMLDivElement>
  src?: string
  alt?: string
  fallback: string
  className?: string
  imgProps?: ComponentProps<"img">
}

function Avatar({
  ref,
  src,
  alt,
  fallback,
  className = "",
  imgProps,
}: AvatarProps) {
  return (
    <div
      ref={ref}
      className={twMerge(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary",
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={alt ?? fallback}
          className="size-full object-cover"
          {...imgProps}
        />
      ) : (
        <span className="text-sm font-semibold text-secondary-foreground">
          {fallback}
        </span>
      )}
    </div>
  )
}

export { Avatar, type AvatarProps }
