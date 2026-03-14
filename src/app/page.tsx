"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import { LeaderboardRow } from "@/components/ui/leaderboard-row";
import { Navbar } from "@/components/ui/navbar";
import { Switch } from "@/components/ui/switch";

const LEADERBOARD_PREVIEW = [
  {
    rank: 1,
    score: 1.2,
    codePreview: "// Trust the algo bro",
    language: "javascript",
  },
  {
    rank: 2,
    score: 1.8,
    codePreview: "// TODO: fix this later lol",
    language: "typescript",
  },
  {
    rank: 3,
    score: 2.4,
    codePreview: "-> FIXME: not authentication",
    language: "rust",
  },
];

const MAX_CODE_LENGTH = 5000;

export default function Home() {
  const [code, setCode] = useState("");
  const [roastMode, setRoastMode] = useState(true);
  const isOverLimit = code.length > MAX_CODE_LENGTH;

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

        {/* Code editor */}
        <CodeEditor
          value={code}
          onChange={setCode}
          placeholder={"// paste your code here..."}
          maxLength={MAX_CODE_LENGTH}
        />

        {/* Actions bar */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Switch
              id="roast-mode"
              checked={roastMode}
              onCheckedChange={setRoastMode}
              label={
                <span className="font-(family-name:--font-jetbrains-mono) text-sm text-accent-green">
                  roast mode
                </span>
              }
              className="data-[state=checked]:bg-accent-green data-[state=checked]:border-accent-green"
            />
            <span className="font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
              // maximum sarcasm enabled
            </span>
          </div>
          <Button variant="accent" size="default" disabled={isOverLimit}>
            $ roast_my_code
          </Button>
        </div>

        {/* Stats hint */}
        <div className="flex items-center justify-center gap-6 font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
          <span>2,847 codes roasted</span>
          <span>·</span>
          <span>avg score: 4.2/10</span>
        </div>

        {/* Spacer */}
        <div className="h-4" />

        {/* Leaderboard preview */}
        <section className="flex flex-col gap-6">
          {/* Section header */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 font-(family-name:--font-jetbrains-mono) text-sm font-bold">
                <span className="text-accent-green">//</span>
                <span>shame_leaderboard</span>
              </div>
              <p className="font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
                // the worst code on the internet, ranked by shame
              </p>
            </div>
            <Link
              href="/leaderboard"
              className="font-(family-name:--font-jetbrains-mono) text-xs text-muted-foreground border border-border px-3 py-1.5 hover:text-foreground transition-colors"
            >
              $ view_all &gt;&gt;
            </Link>
          </div>

          {/* Table */}
          <div className="border border-border overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-6 px-5 h-10 border-b border-border bg-surface font-(family-name:--font-jetbrains-mono) text-xs text-tertiary">
              <span className="w-10 shrink-0">rank</span>
              <span className="w-15 shrink-0">score</span>
              <span className="flex-1">code</span>
              <span className="w-25 shrink-0 text-right">lang</span>
            </div>

            {/* Rows */}
            {LEADERBOARD_PREVIEW.map((row, i) => (
              <LeaderboardRow
                key={row.rank}
                rank={row.rank}
                score={row.score}
                codePreview={row.codePreview}
                language={row.language}
                className={
                  i === LEADERBOARD_PREVIEW.length - 1
                    ? "border-b-0"
                    : undefined
                }
              />
            ))}
          </div>

          {/* Footer */}
          <div className="flex justify-center font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
            showing top 3 of 2,847 ·{" "}
            <Link
              href="/leaderboard"
              className="hover:text-foreground transition-colors"
            >
              view full leaderboard &gt;&gt;
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
