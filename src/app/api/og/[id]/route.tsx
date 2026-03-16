import { ImageResponse } from "@takumi-rs/image-response"
import { TRPCError } from "@trpc/server"
import { z } from "zod"
import { caller } from "@/trpc/server"

const uuidSchema = z.string().uuid()

const verdictColor = (verdict: string) => {
  if (verdict === "catastrophic" || verdict === "needs_serious_help")
    return "#ef4444"
  if (verdict === "needs_improvement" || verdict === "acceptable")
    return "#f59e0b"
  return "#10b981"
}

const verdictLabel = (verdict: string) => {
  return verdict.replace(/_/g, " ")
}

function RoastOgImage({
  score,
  verdict,
  language,
  lineCount,
  roastSnippet,
  processing,
}: {
  score: number
  verdict: string
  language: string
  lineCount: number
  roastSnippet: string
  processing: boolean
}) {
  const circumference = 2 * Math.PI * 78
  const offset = circumference * (1 - score / 10)

  return (
    <div
      tw="w-full h-full flex flex-col items-center justify-center"
      style={{ background: "#111111", fontFamily: "monospace" }}
    >
      {/* Branding */}
      <div
        tw="text-5xl font-bold mb-8"
        style={{ color: "#ff8400", letterSpacing: "-1px" }}
      >
        devroast
      </div>

      {processing ? (
        <div tw="text-2xl" style={{ color: "#666666" }}>
          processing...
        </div>
      ) : (
        <>
          {/* ScoreRing */}
          <div
            tw="relative flex items-center justify-center mb-6"
            style={{ width: 160, height: 160 }}
          >
            <svg
              viewBox="0 0 160 160"
              width={160}
              height={160}
              style={{ position: "absolute", top: 0, left: 0 }}
            >
              <title>Score ring</title>
              <defs>
                <linearGradient
                  id="og-gradient"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="0%"
                >
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              {/* Track */}
              <circle
                cx={80}
                cy={80}
                r={78}
                fill="none"
                stroke="#2e2e2e"
                strokeWidth={4}
              />
              {/* Arc */}
              <circle
                cx={80}
                cy={80}
                r={78}
                fill="none"
                stroke="url(#og-gradient)"
                strokeWidth={4}
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                transform="rotate(-90 80 80)"
              />
            </svg>
            {/* Score number */}
            <div
              tw="absolute flex items-center justify-center gap-1"
              style={{ top: 0, left: 0, width: 160, height: 160 }}
            >
              <span style={{ color: "#ffffff", fontSize: 40, fontWeight: 700 }}>
                {score.toFixed(1)}
              </span>
              <span style={{ color: "#666666", fontSize: 24, fontWeight: 400 }}>
                /10
              </span>
            </div>
          </div>

          {/* Verdict */}
          <div tw="flex items-center mb-4">
            <div
              tw="rounded-full mr-2"
              style={{
                width: 10,
                height: 10,
                background: verdictColor(verdict),
              }}
            />
            <div
              tw="text-xl capitalize"
              style={{ color: verdictColor(verdict) }}
            >
              {verdictLabel(verdict)}
            </div>
          </div>

          {/* Language · line count */}
          <div tw="text-lg mb-4" style={{ color: "#666666" }}>
            {language} · {lineCount} lines
          </div>

          {/* Roast snippet */}
          {roastSnippet && (
            <div
              tw="text-base text-center px-16"
              style={{ color: "#aaaaaa", maxWidth: 900 }}
            >
              {roastSnippet}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const parsed = uuidSchema.safeParse(id)
  if (!parsed.success) {
    return new Response("Bad Request", { status: 400 })
  }

  let data: Awaited<ReturnType<typeof caller.submissions.getById>>
  try {
    data = await caller.submissions.getById({ id })
  } catch (err) {
    if (err instanceof TRPCError && err.code === "NOT_FOUND") {
      return new Response("Not Found", { status: 404 })
    }
    throw err
  }

  const { submission } = data
  const processing = submission.status !== "done"
  const score = parseFloat(submission.score)
  const rawRoast = submission.roast_text
  const roastSnippet =
    rawRoast.length > 120 ? `${rawRoast.slice(0, 120)}…` : rawRoast

  return new ImageResponse(
    <RoastOgImage
      score={score}
      verdict={submission.verdict}
      language={submission.language}
      lineCount={submission.line_count}
      roastSnippet={roastSnippet}
      processing={processing}
    />,
    {
      width: 1200,
      height: 630,
      format: "webp",
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    },
  )
}
