import { CatalogueView } from '@/components/catalogue/catalogue-view'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getCatalogueEvents, getDistinctVillages } from '@/lib/events/service'

export const dynamic = 'force-dynamic'

export default async function CataloguePage() {
  const supabase = await createServerSupabaseClient()
  const [events, villages] = await Promise.all([
    getCatalogueEvents(supabase, { mode: 'all', orientation: 'landscape' }),
    getDistinctVillages(supabase),
  ])
  return <CatalogueView initialVillages={villages} previewEvents={events} />
}
