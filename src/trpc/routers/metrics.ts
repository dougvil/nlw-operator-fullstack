import { sql } from "drizzle-orm"
import { submissions } from "@/db/schema"
import { publicProcedure, router } from "../init"

export const metricsRouter = router({
  getHomeMetrics: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db
      .select({
        totalRoasted: sql<number>`count(*)::int`,
        avgScore: sql<number>`coalesce(round(avg(${submissions.score})::numeric, 1), 0)::float8`,
      })
      .from(submissions)

    return result[0] ?? { totalRoasted: 0, avgScore: 0 }
  }),
})
