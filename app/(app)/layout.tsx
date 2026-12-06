import { AppShell } from '@/components/layout/app-shell'
import { requireUserOrRedirect } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUserOrRedirect('/')
  return <AppShell email={user.email}>{children}</AppShell>
}
