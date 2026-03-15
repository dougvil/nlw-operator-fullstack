import { router } from "../init";
import { leaderboardRouter } from "./leaderboard";
import { metricsRouter } from "./metrics";
import { submissionsRouter } from "./submissions";

export const appRouter = router({
  leaderboard: leaderboardRouter,
  metrics: metricsRouter,
  submissions: submissionsRouter,
});

export type AppRouter = typeof appRouter;
