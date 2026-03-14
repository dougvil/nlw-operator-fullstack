import type { Metadata } from "next";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffBlock, DiffLine } from "@/components/ui/diff-line";
import { Navbar } from "@/components/ui/navbar";
import { ScoreRing } from "@/components/ui/score-ring";

export const metadata: Metadata = {
  title: "roast results | devroast",
  description: "Your code has been roasted.",
};

const STATIC_CODE = `var items = [1, 2, 3, 4, 5]
var total = 0

for (var i = 0; i < items.length; i++) {
  total = total + items[i]
}

console.log(total)`;

type Severity = "critical" | "warning" | "good";

const ISSUES: { severity: Severity; title: string; description: string }[] = [
  {
    severity: "critical",
    title: "using var instead of const/let",
    description:
      "var is function-scoped and leads to hoisting bugs. use const by default, let when reassignment is needed.",
  },
  {
    severity: "warning",
    title: "imperative loop pattern",
    description:
      "for loops are verbose and error-prone. use .reduce() or .map() for cleaner, functional transformations.",
  },
  {
    severity: "good",
    title: "clear naming conventions",
    description:
      "calculateTotal and items are descriptive, self-documenting names that communicate intent without comments.",
  },
  {
    severity: "good",
    title: "single responsibility",
    description:
      "the function does one thing well — calculates a total. no side effects, no mixed concerns, no hidden complexity.",
  },
];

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

export default async function RoastResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await params;

  return (
    <div className="min-h-screen bg-bg-page text-foreground">
      <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />

      <main className="max-w-4xl mx-auto px-10 py-10 flex flex-col gap-10">
        {/* Score Hero */}
        <div className="flex items-center gap-12">
          <ScoreRing score={3.5} />

          <div className="flex flex-col gap-4 flex-1">
            {/* Verdict badge */}
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-accent-red shrink-0" />
              <span className="font-jetbrains text-xs font-medium text-accent-red">
                verdict: needs_serious_help
              </span>
            </div>

            {/* Roast quote */}
            <p className="font-ibm text-xl leading-relaxed text-foreground">
              {
                '"this code looks like it was written during a power outage... in 2005."'
              }
            </p>

            {/* Meta */}
            <div className="flex items-center gap-4 font-jetbrains text-xs text-tertiary">
              <span>lang: javascript</span>
              <span>·</span>
              <span>7 lines</span>
            </div>

            {/* Share button */}
            <div>
              <button
                type="button"
                className="font-jetbrains text-xs text-foreground border border-border px-4 py-2 hover:border-foreground transition-colors cursor-pointer"
              >
                $ share_roast
              </button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Submitted Code Section */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 font-jetbrains text-sm font-bold">
            <span className="text-accent-green">//</span>
            <span>your_submission</span>
          </div>
          <CodeBlock code={STATIC_CODE} lang="javascript" />
        </div>

        {/* Divider */}
        <div className="h-px bg-border" />

        {/* Analysis Section */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2 font-jetbrains text-sm font-bold">
            <span className="text-accent-green">//</span>
            <span>detailed_analysis</span>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {ISSUES.map((issue) => (
              <div
                key={issue.title}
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
        <div className="flex flex-col gap-6 pb-10">
          <div className="flex items-center gap-2 font-jetbrains text-sm font-bold">
            <span className="text-accent-green">//</span>
            <span>suggested_fix</span>
          </div>

          <DiffBlock>
            <div className="flex items-center h-10 px-4 border-b border-border font-jetbrains text-xs text-muted-foreground">
              your_code.js → improved_code.js
            </div>
            <DiffLine variant="context" code="// calculate total from list" />
            <DiffLine variant="removed" code="var items = [1, 2, 3, 4, 5]" />
            <DiffLine variant="removed" code="var total = 0" />
            <DiffLine variant="removed" code="" />
            <DiffLine
              variant="removed"
              code="for (var i = 0; i < items.length; i++) {"
            />
            <DiffLine variant="removed" code="  total = total + items[i]" />
            <DiffLine variant="removed" code="}" />
            <DiffLine variant="added" code="const items = [1, 2, 3, 4, 5]" />
            <DiffLine
              variant="added"
              code="const total = items.reduce((sum, n) => sum + n, 0)"
            />
            <DiffLine variant="context" code="" />
            <DiffLine variant="context" code="console.log(total)" />
          </DiffBlock>
        </div>
      </main>
    </div>
  );
}
