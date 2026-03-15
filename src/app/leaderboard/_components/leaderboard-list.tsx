"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useTRPC } from "@/trpc/client";

const PREVIEW_LINES = 5;
const CLAMP_HEIGHT = "max-h-[138px]";

function getScoreColor(score: number): string {
  if (score >= 7) return "text-accent-green";
  if (score >= 4) return "text-accent-amber";
  return "text-accent-red";
}

function CollapsibleCode({
  html,
  lineCount,
}: {
  html: string;
  lineCount: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const needsCollapse = lineCount > PREVIEW_LINES;

  return (
    <div className="border-t border-border">
      <div
        className={`relative overflow-hidden${needsCollapse && !expanded ? ` ${CLAMP_HEIGHT}` : ""}`}
      >
        <div
          // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted Shiki output
          dangerouslySetInnerHTML={{ __html: html }}
          className="font-mono text-[13px] [&>pre]:px-5 [&>pre]:py-4 [&>pre]:m-0 [&>pre]:overflow-x-auto [&>pre]:leading-relaxed"
        />
        {needsCollapse && !expanded && (
          <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#101010] to-transparent pointer-events-none" />
        )}
      </div>
      {needsCollapse && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-center gap-2 py-2 border-t border-border bg-surface font-jetbrains text-xs text-tertiary hover:text-foreground transition-colors cursor-pointer"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {expanded
            ? "[ collapse ]"
            : `[ +${lineCount - PREVIEW_LINES} lines ]`}
        </button>
      )}
    </div>
  );
}

export function LeaderboardList() {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.leaderboard.getFullLeaderboard.queryOptions(),
  );

  return (
    <div className="flex flex-col gap-5">
      {data.map((entry) => (
        <div key={entry.id} className="border border-border overflow-hidden">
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
                <span
                  className={`text-[13px] font-bold ${getScoreColor(entry.score)}`}
                >
                  {entry.score.toFixed(1)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 font-jetbrains">
              <span className="text-xs text-muted-foreground">
                {entry.language}
              </span>
              <span className="text-xs text-tertiary">
                {entry.lineCount} lines
              </span>
              <Link
                href={`/roast/${entry.id}`}
                className="text-xs text-primary hover:text-primary/80 transition-colors"
              >
                {"[ ver detalhes ]"}
              </Link>
            </div>
          </div>

          {/* Collapsible syntax-highlighted code */}
          <CollapsibleCode
            html={entry.highlightedHtml}
            lineCount={entry.lineCount}
          />
        </div>
      ))}
    </div>
  );
}
