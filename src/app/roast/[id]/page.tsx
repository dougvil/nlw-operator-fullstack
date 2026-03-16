import { TRPCError } from "@trpc/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffBlock, DiffLine } from "@/components/ui/diff-line";
import { Navbar } from "@/components/ui/navbar";
import { ScoreRing } from "@/components/ui/score-ring";
import type { issueSeverityEnum } from "@/db/schema/issues";
import type { verdictEnum } from "@/db/schema/submissions";
import { caller } from "@/trpc/server";
import { RoastProcessing } from "./_components/roast-processing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) {
    return { title: "roast results | devroast" };
  }

  try {
    const { submission } = await caller.submissions.getById({ id });
    return {
      title: `score ${parseFloat(submission.score)}/10 | devroast`,
      description: submission.roast_text
        ? submission.roast_text.slice(0, 160)
        : "Your code has been roasted.",
      openGraph: {
        images: [{ url: `/api/og/${id}`, width: 1200, height: 630 }],
      },
    };
  } catch {
    return {
      title: "roast results | devroast",
      description: "Your code has been roasted.",
    };
  }
}

type Severity = (typeof issueSeverityEnum.enumValues)[number];
type Verdict = (typeof verdictEnum.enumValues)[number];

const SEVERITY_STYLES: Record<Severity, string> = {
  critical: "text-accent-red",
  warning: "text-accent-amber",
  good: "text-accent-green",
};

const SEVERITY_DOT_STYLES: Record<Severity, string> = {
  critical: "bg-accent-red",
  warning: "bg-accent-amber",
  good: "bg-accent-green",
};

const VERDICT_STYLES: Record<Verdict, { dot: string; text: string }> = {
  catastrophic: { dot: "bg-accent-red", text: "text-accent-red" },
  needs_serious_help: { dot: "bg-accent-red", text: "text-accent-red" },
  needs_improvement: { dot: "bg-accent-amber", text: "text-accent-amber" },
  acceptable: { dot: "bg-accent-amber", text: "text-accent-amber" },
  clean_code: { dot: "bg-accent-green", text: "text-accent-green" },
};

export default async function RoastResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!z.string().uuid().safeParse(id).success) {
    notFound();
  }

  try {
    const { submission, issues, diff } = await caller.submissions.getById({
      id,
    });

    if (submission.status === "processing") {
      return <RoastProcessing id={id} />;
    }

    if (submission.status === "error") {
      return (
        <div className="min-h-screen bg-bg-page text-foreground">
          <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />
          <main className="max-w-4xl mx-auto px-10 py-10">
            <p>Something went wrong. Please try again.</p>
          </main>
        </div>
      );
    }

    const verdictStyle = VERDICT_STYLES[submission.verdict];
    const score = parseFloat(submission.score);

    return (
      <div className="min-h-screen bg-bg-page text-foreground">
        <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />

        <main className="max-w-4xl mx-auto px-10 py-10 flex flex-col gap-10">
          {/* Score Hero */}
          <div className="flex items-center gap-12">
            <ScoreRing score={score} />

            <div className="flex flex-col gap-4 flex-1">
              {/* Verdict badge */}
              <div className="flex items-center gap-2">
                <span
                  className={`size-2 rounded-full shrink-0 ${verdictStyle.dot}`}
                />
                <span
                  className={`font-jetbrains text-xs font-medium ${verdictStyle.text}`}
                >
                  verdict: {submission.verdict}
                </span>
              </div>

              {/* Roast quote */}
              <p className="font-ibm text-xl leading-relaxed text-foreground">
                {`"${submission.roast_text}"`}
              </p>

              {/* Meta */}
              <div className="flex items-center gap-4 font-jetbrains text-xs text-tertiary">
                <span>lang: {submission.language}</span>
                <span>·</span>
                <span>{submission.line_count} lines</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border" />

          {/* Submitted Code Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 font-jetbrains text-sm font-bold">
              <span className="text-accent-green">{"//"}</span>
              <span>your_submission</span>
            </div>
            <CodeBlock
              code={submission.code}
              lang={
                submission.language !== "other"
                  ? submission.language
                  : undefined
              }
            />
          </div>

          {/* Divider */}
          <div className="h-px bg-border" />

          {/* Analysis Section */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-2 font-jetbrains text-sm font-bold">
              <span className="text-accent-green">{"//"}</span>
              <span>detailed_analysis</span>
            </div>

            <div className="grid grid-cols-2 gap-5">
              {issues.map((issue) => (
                <div
                  key={issue.id}
                  className="flex flex-col gap-3 p-5 border border-border"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`size-2 rounded-full shrink-0 ${SEVERITY_DOT_STYLES[issue.severity]}`}
                    />
                    <span
                      className={`font-jetbrains text-xs font-medium ${SEVERITY_STYLES[issue.severity]}`}
                    >
                      {issue.severity}
                    </span>
                  </div>
                  <span className="font-jetbrains text-[13px] font-medium text-foreground">
                    {issue.title}
                  </span>
                  <p className="font-ibm text-xs text-muted-foreground leading-relaxed">
                    {issue.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-border" />

          {/* Diff Section */}
          {diff && (
            <div className="flex flex-col gap-6 pb-10">
              <div className="flex items-center gap-2 font-jetbrains text-sm font-bold">
                <span className="text-accent-green">{"//"}</span>
                <span>suggested_fix</span>
              </div>

              <DiffBlock>
                <div className="flex items-center h-10 px-4 border-b border-border font-jetbrains text-xs text-muted-foreground">
                  {`your_code.${submission.language} → improved_code.${submission.language}`}
                </div>
                {diff.original_code.split("\n").map((line, i) => (
                  <DiffLine
                    key={`removed-${i}`}
                    variant="removed"
                    code={line}
                  />
                ))}
                {diff.improved_code.split("\n").map((line, i) => (
                  <DiffLine key={`added-${i}`} variant="added" code={line} />
                ))}
              </DiffBlock>
            </div>
          )}
        </main>
      </div>
    );
  } catch (error) {
    if (error instanceof TRPCError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }
}
