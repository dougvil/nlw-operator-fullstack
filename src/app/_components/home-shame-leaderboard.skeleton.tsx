import Link from "next/link"

export function HomeShameLeaderboardSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      {/* Section header — static content preserved, no CLS */}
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

      {/* Skeleton entries — mirrors CollapsibleCode structure */}
      <div className="border border-border overflow-hidden">
        {[0, 1, 2].map((i) => (
          <div key={i} className={i < 2 ? "border-b border-border" : undefined}>
            {/* Meta row skeleton — same h-10 as real */}
            <div className="flex items-center gap-4 px-5 h-10 bg-surface">
              <span className="w-10 shrink-0 inline-block h-3 rounded animate-pulse bg-border" />
              <span className="w-15 shrink-0 inline-block h-3 rounded animate-pulse bg-border" />
              <span className="flex-1 inline-block h-3 rounded animate-pulse bg-border" />
            </div>
            {/* Code area skeleton — max-h-[138px] matches collapsed clamp height */}
            <div className="border-t border-border bg-[#101010] px-5 py-4 flex flex-col gap-2 max-h-34.5">
              <span className="inline-block h-3 w-full rounded animate-pulse bg-border/40" />
              <span className="inline-block h-3 w-4/5 rounded animate-pulse bg-border/40" />
              <span className="inline-block h-3 w-3/5 rounded animate-pulse bg-border/40" />
              <span className="inline-block h-3 w-full rounded animate-pulse bg-border/40" />
              <span className="inline-block h-3 w-2/3 rounded animate-pulse bg-border/40" />
            </div>
          </div>
        ))}
      </div>

      {/* Footer skeleton */}
      <div className="flex justify-center font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
        <span className="inline-block h-3.5 w-56 rounded animate-pulse bg-border" />
      </div>
    </section>
  )
}
