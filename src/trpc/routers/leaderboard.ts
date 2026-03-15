import { asc, sql } from "drizzle-orm"
import { cacheLife } from "next/cache"
import type { BundledLanguage } from "shiki"
import { codeToHtml } from "shiki"
import { db } from "@/db"
import { submissions } from "@/db/schema"
import { publicProcedure, router } from "../init"

function toShikiLang(lang: string): BundledLanguage {
  return lang === "other" ? "bash" : (lang as BundledLanguage)
}

async function fetchFullLeaderboard() {
  "use cache"
  cacheLife("hours")

  const rows = await db
    .select({
      id: submissions.id,
      score: submissions.score,
      language: submissions.language,
      code: submissions.code,
    })
    .from(submissions)
    .orderBy(asc(submissions.score))
    .limit(20)

  return Promise.all(
    rows.map(async (row, i) => ({
      rank: i + 1,
      score: Number(row.score),
      language: row.language,
      lineCount: row.code.split("\n").length,
      highlightedHtml: await codeToHtml(row.code, {
        lang: toShikiLang(row.language),
        theme: "vesper",
      }),
      id: row.id,
    })),
  )
}

export const leaderboardRouter = router({
  getFullLeaderboard: publicProcedure.query(() => fetchFullLeaderboard()),

  getShameLeaderboard: publicProcedure.query(async ({ ctx }) => {
    const [rows, [countResult]] = await Promise.all([
      ctx.db
        .select({
          id: submissions.id,
          score: submissions.score,
          language: submissions.language,
          code: submissions.code,
        })
        .from(submissions)
        .orderBy(asc(submissions.score))
        .limit(3),
      ctx.db.select({ total: sql<number>`count(*)::int` }).from(submissions),
    ])

    const rankedRows = await Promise.all(
      rows.map(async (row, i) => ({
        rank: i + 1,
        score: Number(row.score),
        language: row.language,
        lineCount: row.code.split("\n").length,
        highlightedHtml: await codeToHtml(row.code, {
          lang: toShikiLang(row.language),
          theme: "vesper",
        }),
        id: row.id,
      })),
    )

    return {
      rows: rankedRows,
      total: countResult?.total ?? 0,
    }
  }),
})
