import { ManageEvents } from '@/components/events/manage-events'
import { requireUserOrRedirect } from '@/lib/auth'
import { filterEvents, getDistinctVillages } from '@/lib/events/service'

export const dynamic = 'force-dynamic'

export default async function ManageEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ village?: string }>
}) {
  const params = await searchParams
  const village = params.village ?? ''
  const { supabase } = await requireUserOrRedirect('/manage-events')
  const [result, villages] = await Promise.all([
    filterEvents(supabase, { village, page: 1, pageSize: 10, sort: 'event_date', dir: 'desc' }),
    getDistinctVillages(supabase),
  ])

  return <ManageEvents initialVillage={village} initialResult={result} initialVillages={villages} />
}
