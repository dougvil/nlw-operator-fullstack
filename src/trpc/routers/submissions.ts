import { TRPCError } from "@trpc/server"
import { asc, eq } from "drizzle-orm"
import { z } from "zod"
import { diffs } from "@/db/schema/diffs"
import { issues } from "@/db/schema/issues"
import { submissions } from "@/db/schema/submissions"
import { publicProcedure, router } from "../init"

export const submissionsRouter = router({
  create: publicProcedure
    .input(
      z.object({
        code: z.string().min(1).max(5000),
        language: z.enum([
          "javascript",
          "typescript",
          "python",
          "rust",
          "go",
          "java",
          "sql",
          "html",
          "css",
          "json",
          "bash",
          "other",
        ]),
        roast_mode: z.boolean(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const line_count = input.code.split("\n").length
      const [inserted] = await ctx.db
        .insert(submissions)
        .values({
          code: input.code,
          language: input.language,
          line_count,
          roast_mode: input.roast_mode,
          status: "processing",
          score: "0.00",
          verdict: "acceptable",
          roast_text: "",
        })
        .returning({ id: submissions.id })
      return { id: inserted.id }
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const submission = await ctx.db.query.submissions.findFirst({
        where: eq(submissions.id, input.id),
      })
      if (!submission) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Submission not found",
        })
      }
      const [issuesList, diff] = await Promise.all([
        ctx.db
          .select()
          .from(issues)
          .where(eq(issues.submission_id, input.id))
          .orderBy(asc(issues.display_order)),
        ctx.db.select().from(diffs).where(eq(diffs.submission_id, input.id)),
      ])
      return { submission, issues: issuesList, diff: diff[0] ?? null }
    }),
})
