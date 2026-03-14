"use client"

import NumberFlow from "@number-flow/react"
import { useSuspenseQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useTRPC } from "@/trpc/client"

export function HomeStats() {
  const trpc = useTRPC()
  const { data } = useSuspenseQuery(trpc.metrics.getHomeMetrics.queryOptions())

  const [totalRoasted, setTotalRoasted] = useState(0)
  const [avgScore, setAvgScore] = useState(0)

  useEffect(() => {
    setTotalRoasted(data.totalRoasted)
    setAvgScore(data.avgScore)
  }, [data.totalRoasted, data.avgScore])

  return (
    <div className="flex items-center justify-center gap-6 font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
      <span className="flex items-center gap-1">
        <NumberFlow value={totalRoasted} /> codes roasted
      </span>
      <span>·</span>
      <span className="flex items-center gap-1">
        avg score:{" "}
        <NumberFlow
          value={avgScore}
          format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
        />
        /10
      </span>
    </div>
  )
}
