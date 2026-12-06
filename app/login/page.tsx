import { LoginForm } from '@/components/auth/login-form'
import { isSupabaseConfigured } from '@/lib/config'
import { ClipboardList } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; config?: string }>
}) {
  const params = await searchParams
  const nextPath = params.next?.startsWith('/') ? params.next : '/'
  const configMissing = !isSupabaseConfigured() || params.config === 'missing'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
          <ClipboardList className="size-5" />
        </span>
        <div>
          <p className="text-sm font-bold">Event Catalog</p>
          <p className="text-xs text-muted-foreground">कार्यक्रम अभिलेख</p>
        </div>
      </div>
      <LoginForm nextPath={nextPath} configMissing={configMissing} />
    </div>
  )
}
