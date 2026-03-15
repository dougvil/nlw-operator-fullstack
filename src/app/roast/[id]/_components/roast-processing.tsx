"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { analyzeSubmission } from "@/app/actions/analyze-submission";
import { Navbar } from "@/components/ui/navbar";

const LINES = [
  "$ analyzing code...",
  "> running shame detector...",
  "> calculating cringe score...",
  "> generating roast...",
];

export function RoastProcessing({ id }: { id: string }) {
  const router = useRouter();

  useEffect(() => {
    analyzeSubmission(id).catch(() => {
      // error — page will re-render with status "error" on next refresh
    });
  }, [id]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: router is stable in Next.js 13+
  useEffect(() => {
    const interval = setInterval(() => {
      router.refresh();
    }, 2000);

    const timeout = setTimeout(() => {
      clearInterval(interval);
      router.push("/");
    }, 60000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar links={[{ label: "leaderboard", href: "/leaderboard" }]} />
      <main
        className="flex-1 flex items-center justify-center px-6"
        aria-live="polite"
        aria-label="Analyzing your code, please wait"
      >
        <div className="font-(family-name:--font-jetbrains-mono) text-sm sm:text-base space-y-2">
          {LINES.map((line, i) => (
            <div
              key={line}
              className="flex items-center gap-2 opacity-0 animate-fadeIn"
              style={{ animationDelay: `${i * 0.6}s` }}
            >
              <span
                className={
                  line.startsWith("$")
                    ? "text-accent-green"
                    : "text-muted-foreground"
                }
              >
                {line}
              </span>
            </div>
          ))}
          <div
            className="flex items-center gap-1 opacity-0 animate-fadeIn"
            style={{ animationDelay: `${LINES.length * 0.6}s` }}
          >
            <span className="text-accent-green">$</span>
            <span className="inline-block w-2 h-4 bg-accent-green animate-pulse" />
          </div>
        </div>
      </main>
    </div>
  );
}
