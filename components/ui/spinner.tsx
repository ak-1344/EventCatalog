export function Spinner({ className = 'size-4' }: { className?: string }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current/30 border-t-current ${className}`}
      aria-hidden="true"
    />
  )
}

export function PageSpinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-primary" role="status">
      <Spinner className="size-8" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

export function RouteSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true">
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="h-4 w-80 rounded bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-32 rounded-xl bg-card shadow-sm" />
        <div className="h-32 rounded-xl bg-card shadow-sm" />
      </div>
      <div className="h-72 rounded-xl bg-card shadow-sm" />
    </div>
  )
}
