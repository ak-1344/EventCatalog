import { PrintCatalogue } from '@/components/catalogue/print-catalogue'
import { pdfTitle } from '@/lib/pdf/dataset'
import { getCatalogueEvents } from '@/lib/events/service'
import type { PdfMode, PdfOrientation, PdfRequest } from '@/lib/events/types'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function PrintPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const mode: PdfMode = params.mode === 'filtered' || params.mode === 'village' ? params.mode : 'all'
  const orientation: PdfOrientation = params.orientation === 'portrait' ? 'portrait' : 'landscape'
  const villages = (Array.isArray(params.village) ? params.village : params.village ? [params.village] : []).map((name) => name.trim()).filter(Boolean)
  const request: PdfRequest = { mode, orientation, village: mode === 'filtered' ? villages[0] : undefined, start: mode === 'filtered' && typeof params.start === 'string' ? params.start : undefined, end: mode === 'filtered' && typeof params.end === 'string' ? params.end : undefined, villages: mode === 'village' ? villages : undefined }
  const supabase = await createServerSupabaseClient()
  const events = await getCatalogueEvents(supabase, request)
  return <PrintCatalogue events={events} orientation={orientation} title={pdfTitle(request)} />
}
