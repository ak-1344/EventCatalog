import { DashboardView } from '@/components/dashboard/dashboard-view'
import { requireUserOrRedirect } from '@/lib/auth'
import { getDashboardStats, getRecentEvents, getVillageStatistics } from '@/lib/events/service'
import { toUserErrorMessage } from '@/lib/events/errors'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { supabase } = await requireUserOrRedirect('/')
  try {
    const [stats, villages, recent] = await Promise.all([
      getDashboardStats(supabase),
      getVillageStatistics(supabase),
      getRecentEvents(supabase, 4),
    ])
    return (
      <DashboardView
        totalEvents={stats.total_events}
        totalVillages={stats.total_villages}
        villages={villages}
        recent={recent}
      />
    )
  } catch (error) {
    return (
      <DashboardView
        totalEvents={0}
        totalVillages={0}
        villages={[]}
        recent={[]}
        error={toUserErrorMessage(error, 'Dashboard data could not be loaded.')}
      />
    )
  }
}
