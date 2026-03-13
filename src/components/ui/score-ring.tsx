import { type HTMLAttributes, forwardRef } from "react";
import { twMerge } from "tailwind-merge";

const GRADIENT_ID = "score-ring-gradient";

interface ScoreRingProps extends HTMLAttributes<HTMLDivElement> {
  score: number;
  size?: number;
}

const ScoreRing = forwardRef<HTMLDivElement, ScoreRingProps>(
  ({ score, size = 180, className = "", ...props }, ref) => {
    const clampedScore = Math.min(10, Math.max(0, score));
    const fraction = clampedScore / 10;
    const strokeWidth = 4;
    const r = size / 2 - strokeWidth / 2;
    const cx = size / 2;
    const cy = size / 2;
    const circumference = 2 * Math.PI * r;
    const dashOffset = circumference * (1 - fraction);

    const scoreLabel =
      clampedScore % 1 === 0
        ? clampedScore.toString()
        : clampedScore.toFixed(1);

    return (
      <div
        ref={ref}
        className={twMerge(
          "relative inline-flex items-center justify-center",
          className,
        )}
        style={{ width: size, height: size }}
        {...props}
      >
        <svg
          width={size}
          height={size}
          className="absolute inset-0"
          style={{ transform: "rotate(-90deg)" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={GRADIENT_ID} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>

          {/* Track circle */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />

          {/* Score arc */}
          {clampedScore > 0 && (
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={`url(#${GRADIENT_ID})`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
            />
          )}
        </svg>

        {/* Center label */}
        <div className="flex items-end gap-0.5">
          <span
            className="font-mono font-bold leading-none text-foreground"
            style={{ fontSize: Math.round(size * 0.267) }}
          >
            {scoreLabel}
          </span>
          <span
            className="font-mono leading-none text-tertiary"
            style={{ fontSize: Math.round(size * 0.089), marginBottom: 2 }}
          >
            /10
          </span>
        </div>
      </div>
    );
  },
);

ScoreRing.displayName = "ScoreRing";

export { ScoreRing, type ScoreRingProps };
