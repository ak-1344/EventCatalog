'use client'

import { buttonPrimary } from '@/lib/ui'

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="rounded-xl border border-red-200 bg-card p-6">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error.message || 'The page could not be loaded.'}</p>
      <button className={`${buttonPrimary} mt-4`} onClick={reset}>
        Try again
      </button>
    </div>
  )
}
