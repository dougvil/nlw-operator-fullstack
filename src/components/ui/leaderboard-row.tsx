import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

interface LeaderboardRowProps extends ComponentProps<"div"> {
  rank: string | number
  score: number
  codePreview: string
  language: string
}

function getScoreColor(score: number): string {
  if (score >= 7) return "text-accent-green"
  if (score >= 4) return "text-accent-amber"
  return "text-accent-red"
}

function LeaderboardRow({
  rank,
  score,
  codePreview,
  language,
  className = "",
  ref,
  ...props
}: LeaderboardRowProps) {
  return (
    <div
      ref={ref}
      className={twMerge(
        "flex items-center gap-6 px-5 py-4 border-b border-border font-mono",
        className,
      )}
      {...props}
    >
      {/* Rank */}
      <span className="w-10 shrink-0 text-tertiary text-[13px]">
        {typeof rank === "number" ? `#${rank}` : rank}
      </span>

      {/* Score */}
      <span
        className={twMerge(
          "w-15 shrink-0 font-bold text-[13px]",
          getScoreColor(score),
        )}
      >
        {score % 1 === 0 ? score : score.toFixed(1)}
      </span>

      {/* Code preview */}
      <span className="flex-1 min-w-0 text-muted-foreground text-xs truncate">
        {codePreview}
      </span>

      {/* Language */}
      <span className="w-25 shrink-0 text-tertiary text-xs text-right">
        {language}
      </span>
    </div>
  )
}

export { LeaderboardRow, type LeaderboardRowProps }
