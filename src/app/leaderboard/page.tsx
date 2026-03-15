import type { Metadata } from "next"
import { Suspense } from "react"
import { Navbar } from "@/components/ui/navbar"
import { HydrateClient, prefetch, trpc } from "@/trpc/server"
import { LeaderboardList } from "./_components/leaderboard-list"
import { LeaderboardListSkeleton } from "./_components/leaderboard-list.skeleton"

export const metadata: Metadata = {
  title: "shame_leaderboard | devroast",
  description:
    "The most roasted code on the internet. Browse the lowest-scoring submissions from developers around the world.",
}

export default async function LeaderboardPage() {
  prefetch(trpc.leaderboard.getFullLeaderboard.queryOptions())

  return (
    <HydrateClient>
      <div className="min-h-screen bg-bg-page">
        <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />

        <div className="max-w-7xl mx-auto px-20 py-10 flex flex-col gap-10">
          {/* Hero */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="font-jetbrains font-bold text-[32px] text-accent-green leading-none">
                {">"}
              </span>
              <h1 className="font-jetbrains font-bold text-[28px] text-foreground leading-none">
                shame_leaderboard
              </h1>
            </div>
            <p className="font-ibm text-sm text-muted-foreground">
              {"// the most roasted code on the internet"}
            </p>
          </div>

          {/* Entries */}
          <Suspense fallback={<LeaderboardListSkeleton />}>
            <LeaderboardList />
          </Suspense>
        </div>
      </div>
    </HydrateClient>
  )
}
