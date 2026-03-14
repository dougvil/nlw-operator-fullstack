import type { Metadata } from "next"
import type { BundledLanguage } from "shiki"
import { CodeBlock } from "@/components/ui/code-block"
import { Navbar } from "@/components/ui/navbar"

export const metadata: Metadata = {
  title: "shame_leaderboard | devroast",
  description:
    "The most roasted code on the internet. Browse the lowest-scoring submissions from developers around the world.",
}

interface Entry {
  rank: number
  score: number
  language: BundledLanguage
  lines: number
  code: string
}

const entries: Entry[] = [
  {
    rank: 1,
    score: 1.2,
    language: "javascript",
    lines: 3,
    code: `eval(prompt("enter code"))
document.write(response)
// trust the user lol`,
  },
  {
    rank: 2,
    score: 1.8,
    language: "typescript",
    lines: 3,
    code: `if (x == true) { return true; }
else if (x == false) { return false; }
else { return !false; }`,
  },
  {
    rank: 3,
    score: 2.1,
    language: "sql",
    lines: 2,
    code: `SELECT * FROM users WHERE 1=1
-- TODO: add authentication`,
  },
  {
    rank: 4,
    score: 2.3,
    language: "java",
    lines: 3,
    code: `catch (e) {
  // ignore
}`,
  },
  {
    rank: 5,
    score: 2.5,
    language: "javascript",
    lines: 3,
    code: `const sleep = (ms) =>
  new Date(Date.now() + ms)
  while(new Date() < end) {}`,
  },
]

export default async function LeaderboardPage() {
  return (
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
            // the most roasted code on the internet
          </p>
          <div className="flex items-center gap-2">
            <span className="font-ibm text-xs text-tertiary">
              2,847 submissions
            </span>
            <span className="font-ibm text-xs text-tertiary">·</span>
            <span className="font-ibm text-xs text-tertiary">
              avg score: 4.2/10
            </span>
          </div>
        </div>

        {/* Entries */}
        <div className="flex flex-col gap-5">
          {entries.map((entry) => (
            <div
              key={entry.rank}
              className="border border-border overflow-hidden"
            >
              {/* Meta row */}
              <div className="flex items-center justify-between h-12 px-5 border-b border-border">
                <div className="flex items-center gap-4 font-jetbrains">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] text-tertiary">#</span>
                    <span className="text-[13px] font-bold text-accent-amber">
                      {entry.rank}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-tertiary">score:</span>
                    <span className="text-[13px] font-bold text-accent-red">
                      {entry.score}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 font-jetbrains">
                  <span className="text-xs text-muted-foreground">
                    {entry.language}
                  </span>
                  <span className="text-xs text-tertiary">
                    {entry.lines} lines
                  </span>
                </div>
              </div>

              {/* Code block */}
              <CodeBlock
                code={entry.code}
                lang={entry.language}
                className="border-0"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
