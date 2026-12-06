import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getCatalogueEvents } from '@/lib/events/service'
import type { PdfRequest } from '@/lib/events/types'
import { isValidPdfMode } from '@/lib/pdf/dataset'
import { renderCatalogPdf } from '@/lib/pdf/render'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export async function POST(request: Request) {
  try {
    const supabase = await createServerSupabaseClient()

    const body = (await request.json()) as Partial<PdfRequest>
    if (!body.mode || !isValidPdfMode(body.mode)) {
      return jsonError('A valid PDF mode is required.', 400)
    }

    const pdfRequest: PdfRequest = {
      mode: body.mode,
      orientation: body.orientation === 'portrait' ? 'portrait' : 'landscape',
      village: body.village,
      start: body.start,
      end: body.end,
      villages: Array.isArray(body.villages) ? [...new Set(body.villages)] : [],
    }

    const events = await getCatalogueEvents(supabase, pdfRequest)
    const pdf = await renderCatalogPdf(events, pdfRequest)

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="event-catalog.pdf"',
        'Cache-Control': 'no-store',
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'PDF generation failed.'
    return jsonError(message, 500)
  }
}
