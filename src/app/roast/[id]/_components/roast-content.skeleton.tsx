import { Navbar } from "@/components/ui/navbar";

export function RoastContentSkeleton() {
  return (
    <div className="min-h-screen bg-bg-page text-foreground">
      <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />

      <main className="max-w-4xl mx-auto px-10 py-10 flex flex-col gap-10">
        {/* Score Hero skeleton */}
        <div className="flex items-center gap-12">
          {/* ScoreRing placeholder */}
          <span className="size-32 shrink-0 rounded-full animate-pulse bg-border" />

          <div className="flex flex-col gap-4 flex-1">
            {/* Verdict badge */}
            <span className="inline-block h-4 w-36 rounded animate-pulse bg-border" />
            {/* Roast quote lines */}
            <div className="flex flex-col gap-2">
              <span className="inline-block h-5 w-full rounded animate-pulse bg-border" />
              <span className="inline-block h-5 w-11/12 rounded animate-pulse bg-border" />
              <span className="inline-block h-5 w-4/5 rounded animate-pulse bg-border" />
            </div>
            {/* Meta */}
            <span className="inline-block h-3 w-40 rounded animate-pulse bg-border" />
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Code block skeleton */}
        <div className="flex flex-col gap-4">
          <span className="inline-block h-4 w-32 rounded animate-pulse bg-border" />
          <div className="bg-[#101010] border border-border px-5 py-4 flex flex-col gap-2 min-h-40">
            {[100, 80, 90, 60, 75, 85, 50].map((w, i) => (
              <span
                key={i}
                className="inline-block h-3 rounded animate-pulse bg-border/40"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        </div>

        <div className="h-px bg-border" />

        {/* Analysis grid skeleton */}
        <div className="flex flex-col gap-6">
          <span className="inline-block h-4 w-40 rounded animate-pulse bg-border" />
          <div className="grid grid-cols-2 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex flex-col gap-3 p-5 border border-border"
              >
                <span className="inline-block h-3 w-16 rounded animate-pulse bg-border" />
                <span className="inline-block h-4 w-3/4 rounded animate-pulse bg-border" />
                <div className="flex flex-col gap-1.5">
                  <span className="inline-block h-3 w-full rounded animate-pulse bg-border/60" />
                  <span className="inline-block h-3 w-5/6 rounded animate-pulse bg-border/60" />
                  <span className="inline-block h-3 w-4/5 rounded animate-pulse bg-border/60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
