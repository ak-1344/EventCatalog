'use client'

import { Check, X } from 'lucide-react'

export type ToastState = { message: string; type: 'success' | 'error' } | null

export function Toast({ toast, close }: { toast: ToastState; close: () => void }) {
  if (!toast) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-xl border bg-card px-4 py-3 shadow-lg ${
        toast.type === 'success' ? 'border-emerald-200' : 'border-red-200'
      }`}
    >
      <span
        className={`grid size-8 place-items-center rounded-full ${
          toast.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
        }`}
      >
        {toast.type === 'success' ? <Check className="size-4" /> : <X className="size-4" />}
      </span>
      <span className="text-sm">{toast.message}</span>
      <button onClick={close} className="ml-auto text-muted-foreground" aria-label="Close notification">
        <X className="size-4" />
      </button>
    </div>
  )
}
