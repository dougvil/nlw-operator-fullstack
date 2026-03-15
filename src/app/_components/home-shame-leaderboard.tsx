"use client"

import { useSuspenseQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useState } from "react"
import { useTRPC } from "@/trpc/client"

const PREVIEW_LINES = 5
// text-[13px] leading-relaxed (1.625) * 5 lines + py-4 (32px padding) ≈ 138px
const CLAMP_HEIGHT = "max-h-[138px]"

function getScoreColor(score: number): string {
  if (score >= 7) return "text-accent-green"
  if (score >= 4) return "text-accent-amber"
  return "text-accent-red"
}

function CollapsibleCode({
  html,
  lineCount,
}: {
  html: string
  lineCount: number
}) {
  const [expanded, setExpanded] = useState(false)
  const needsCollapse = lineCount > PREVIEW_LINES

  return (
    <div className="border-t border-border">
      <div
        className={`relative overflow-hidden${needsCollapse && !expanded ? ` ${CLAMP_HEIGHT}` : ""}`}
      >
        <div
          // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted Shiki output
          dangerouslySetInnerHTML={{ __html: html }}
          className="font-mono text-[13px] [&>pre]:px-5 [&>pre]:py-4 [&>pre]:m-0 [&>pre]:overflow-x-auto [&>pre]:leading-relaxed"
        />
        {needsCollapse && !expanded && (
          <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#101010] to-transparent pointer-events-none" />
        )}
      </div>
      {needsCollapse && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-center gap-2 py-2 border-t border-border bg-surface font-(family-name:--font-jetbrains-mono) text-xs text-tertiary hover:text-foreground transition-colors cursor-pointer"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`shrink-0 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {expanded
            ? "[ collapse ]"
            : `[ +${lineCount - PREVIEW_LINES} lines ]`}
        </button>
      )}
    </div>
  )
}

export function HomeShameLeaderboard() {
  const trpc = useTRPC()
  const { data } = useSuspenseQuery(
    trpc.leaderboard.getShameLeaderboard.queryOptions(),
  )

  return (
    <section className="flex flex-col gap-6">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 font-(family-name:--font-jetbrains-mono) text-sm font-bold">
            <span className="text-accent-green">//</span>
            <span>shame_leaderboard</span>
          </div>
          <p className="font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
            // the worst code on the internet, ranked by shame
          </p>
        </div>
        <Link
          href="/leaderboard"
          className="font-(family-name:--font-jetbrains-mono) text-xs text-muted-foreground border border-border px-3 py-1.5 hover:text-foreground transition-colors"
        >
          $ view_all &gt;&gt;
        </Link>
      </div>

      {/* Entries */}
      <div className="border border-border overflow-hidden">
        {data.rows.map((row, i) => (
          <div
            key={row.id}
            className={
              i < data.rows.length - 1 ? "border-b border-border" : undefined
            }
          >
            {/* Meta row */}
            <div className="flex items-center gap-4 px-5 h-10 bg-surface font-(family-name:--font-jetbrains-mono) text-xs text-tertiary">
              <span className="w-10 shrink-0">#{row.rank}</span>
              <span
                className={`w-15 shrink-0 font-bold ${getScoreColor(row.score)}`}
              >
                {row.score.toFixed(1)}
              </span>
              <span className="flex-1">{row.language}</span>
            </div>

            {/* Collapsible syntax-highlighted code */}
            <CollapsibleCode
              html={row.highlightedHtml}
              lineCount={row.lineCount}
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex justify-center gap-1 font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
        <span>showing top 3 of {data.total.toLocaleString()} ·</span>
        <Link
          href="/leaderboard"
          className="hover:text-foreground transition-colors"
        >
          view full leaderboard &gt;&gt;
        </Link>
      </div>
    </section>
  )
}
