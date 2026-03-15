"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { diffs } from "@/db/schema/diffs";
import { issues } from "@/db/schema/issues";
import { submissions } from "@/db/schema/submissions";
import { analyzeCode } from "@/lib/ai/analyze";

export async function analyzeSubmission(submissionId: string): Promise<void> {
  const idSchema = z.string().uuid();
  if (!idSchema.safeParse(submissionId).success) {
    throw new Error("Invalid submission ID");
  }

  try {
    const submission = await db.query.submissions.findFirst({
      where: eq(submissions.id, submissionId),
    });

    if (!submission) {
      throw new Error("Submission not found");
    }

    if (submission.status !== "processing") return;

    const result = await analyzeCode({
      code: submission.code,
      language: submission.language,
      roast_mode: submission.roast_mode,
    });

    await db.transaction(async (tx) => {
      await tx
        .update(submissions)
        .set({
          score: result.score.toFixed(2),
          verdict: result.verdict,
          roast_text: result.roast_text,
          status: "done",
        })
        .where(eq(submissions.id, submissionId));

      if (result.issues.length > 0) {
        await tx.insert(issues).values(
          result.issues.map((issue) => ({
            submission_id: submissionId,
            ...issue,
          })),
        );
      }

      await tx.insert(diffs).values({
        submission_id: submissionId,
        original_code: result.diff.original_code,
        improved_code: result.diff.improved_code,
      });
    });
  } catch (error) {
    await db
      .update(submissions)
      .set({ status: "error" })
      .where(eq(submissions.id, submissionId))
      .catch(() => {});
    throw error;
  }
}
