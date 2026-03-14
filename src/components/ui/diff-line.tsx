import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

type DiffLineType = "removed" | "added" | "context"

interface DiffLineProps extends ComponentProps<"div"> {
  variant: DiffLineType
  code: string
}

const VARIANT_STYLES: Record<
  DiffLineType,
  { row: string; prefix: string; code: string }
> = {
  removed: {
    row: "bg-[#1a0a0a]",
    prefix: "text-accent-red",
    code: "text-muted-foreground",
  },
  added: {
    row: "bg-[#0a1a0f]",
    prefix: "text-accent-green",
    code: "text-foreground",
  },
  context: {
    row: "",
    prefix: "text-tertiary",
    code: "text-muted-foreground",
  },
}

const PREFIX: Record<DiffLineType, string> = {
  removed: "-",
  added: "+",
  context: " ",
}

function DiffLine({
  variant,
  code,
  className = "",
  ref,
  ...props
}: DiffLineProps) {
  const styles = VARIANT_STYLES[variant]
  return (
    <div
      ref={ref}
      className={twMerge(
        "flex gap-2 px-4 py-2 font-mono text-[13px] leading-normal",
        styles.row,
        className,
      )}
      {...props}
    >
      <span className={twMerge("shrink-0 select-none w-3", styles.prefix)}>
        {PREFIX[variant]}
      </span>
      <span className={styles.code}>{code}</span>
    </div>
  )
}

interface DiffBlockProps extends ComponentProps<"div"> {}

function DiffBlock({ className = "", ref, ...props }: DiffBlockProps) {
  return (
    <div
      ref={ref}
      className={twMerge(
        "flex flex-col border border-border font-mono",
        className,
      )}
      {...props}
    />
  )
}

export { DiffBlock, DiffLine, type DiffLineProps }
