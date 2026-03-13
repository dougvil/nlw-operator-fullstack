import { type HTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

type DiffLineType = "removed" | "added" | "context";

interface DiffLineProps extends HTMLAttributes<HTMLDivElement> {
  variant: DiffLineType;
  code: string;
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
};

const PREFIX: Record<DiffLineType, string> = {
  removed: "-",
  added: "+",
  context: " ",
};

const DiffLine = forwardRef<HTMLDivElement, DiffLineProps>(
  ({ variant, code, className = "", ...props }, ref) => {
    const styles = VARIANT_STYLES[variant];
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
    );
  },
);

DiffLine.displayName = "DiffLine";

interface DiffBlockProps extends HTMLAttributes<HTMLDivElement> {}

const DiffBlock = forwardRef<HTMLDivElement, DiffBlockProps>(
  ({ className = "", ...props }, ref) => (
    <div
      ref={ref}
      className={twMerge(
        "flex flex-col border border-border font-mono",
        className,
      )}
      {...props}
    />
  ),
);

DiffBlock.displayName = "DiffBlock";

export { DiffLine, DiffBlock, type DiffLineProps };
