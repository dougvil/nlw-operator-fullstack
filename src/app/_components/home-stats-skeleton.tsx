export function HomeStatsSkeleton() {
  return (
    <div className="flex items-center justify-center gap-6 font-(family-name:--font-ibm-plex-mono) text-xs text-tertiary">
      <span className="inline-block h-4 w-32 animate-pulse rounded bg-border" />
      <span>·</span>
      <span className="inline-block h-4 w-28 animate-pulse rounded bg-border" />
    </div>
  )
}
