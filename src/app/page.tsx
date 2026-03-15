import { Suspense } from "react";
import { Navbar } from "@/components/ui/navbar";
import { HydrateClient, prefetch, trpc } from "@/trpc/server";
import { HomeCodeSection } from "./_components/home-code-section";
import { HomeShameLeaderboard } from "./_components/home-shame-leaderboard";
import { HomeShameLeaderboardSkeleton } from "./_components/home-shame-leaderboard.skeleton";
import { HomeStats } from "./_components/home-stats";
import { HomeStatsSkeleton } from "./_components/home-stats-skeleton";

export default function Home() {
  prefetch(trpc.metrics.getHomeMetrics.queryOptions());
  prefetch(trpc.leaderboard.getShameLeaderboard.queryOptions());

  return (
    <div className="min-h-screen bg-bg-page text-foreground">
      <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />

      <main className="max-w-4xl mx-auto px-10 py-20 flex flex-col gap-8">
        {/* Hero */}
        <div className="flex flex-col gap-3">
          <h1 className="font-(family-name:--font-jetbrains-mono) text-4xl font-bold flex items-center gap-3 flex-wrap">
            <span className="text-accent-green">$</span>
            <span>paste your code. get roasted.</span>
          </h1>
          <p className="font-(family-name:--font-ibm-plex-mono) text-sm text-muted-foreground">
            {
              "// drop your code below and we'll rate it — brutally honest or full roast mode"
            }
          </p>
        </div>

        {/* Code editor + actions (interactive, Client Component) */}
        <HomeCodeSection />

        {/* Stats + Shame leaderboard — wrapped in Suspense so HydrateClient (async) doesn't block the page shell */}
        <Suspense
          fallback={
            <>
              <HomeStatsSkeleton />
              <div className="h-4" />
              <HomeShameLeaderboardSkeleton />
            </>
          }
        >
          <HydrateClient>
            <Suspense fallback={<HomeStatsSkeleton />}>
              <HomeStats />
            </Suspense>

            {/* Spacer */}
            <div className="h-4" />

            <Suspense fallback={<HomeShameLeaderboardSkeleton />}>
              <HomeShameLeaderboard />
            </Suspense>
          </HydrateClient>
        </Suspense>
      </main>
    </div>
  );
}
