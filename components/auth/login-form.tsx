'use client'

import { useState } from 'react'
import { signInAction } from '@/app/actions/auth'
import { useApp } from '@/app/providers'
import { Spinner } from '@/components/ui/spinner'
import { buttonPrimary, inputClass } from '@/lib/ui'

export function LoginForm({
  nextPath,
  configMissing,
}: {
  nextPath: string
  configMissing: boolean
}) {
  const { t } = useApp()
  const [error, setError] = useState<string | null>(configMissing ? t.configMissing : null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
      action={async (formData) => {
        setPending(true)
        setError(null)
        const result = await signInAction(formData)
        if (result?.error) setError(result.error)
        setPending(false)
      }}
    >
      <div>
        <h1 className="text-2xl font-bold">{t.loginTitle}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.loginHelp}</p>
      </div>
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <input type="hidden" name="next" value={nextPath} />
      <label className="block text-sm font-medium">
        {t.email}
        <input className={`${inputClass} mt-1.5`} type="email" name="email" autoComplete="username" required disabled={configMissing} />
      </label>
      <label className="block text-sm font-medium">
        {t.password}
        <input className={`${inputClass} mt-1.5`} type="password" name="password" autoComplete="current-password" required disabled={configMissing} />
      </label>
      <button className={`${buttonPrimary} w-full`} type="submit" disabled={pending || configMissing}>
        {pending ? <Spinner /> : null}
        {pending ? t.loading : t.signIn}
      </button>
    </form>
  )
}
