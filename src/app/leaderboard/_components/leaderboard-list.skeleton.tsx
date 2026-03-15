export function LeaderboardListSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="border border-border overflow-hidden">
          {/* Meta row skeleton */}
          <div className="flex items-center justify-between h-12 px-5 border-b border-border">
            <div className="flex items-center gap-4">
              <span className="inline-block h-3 w-6 rounded animate-pulse bg-border" />
              <span className="inline-block h-3 w-14 rounded animate-pulse bg-border" />
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-block h-3 w-16 rounded animate-pulse bg-border" />
              <span className="inline-block h-3 w-10 rounded animate-pulse bg-border" />
            </div>
          </div>
          {/* Code area skeleton — mirrors collapsed clamp height */}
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
  )
}
