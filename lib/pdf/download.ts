import type { PdfRequest } from '@/lib/events/types'

export async function downloadCatalogPdf(request: PdfRequest): Promise<void> {
  const response = await fetch('/api/pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    let message = 'PDF generation failed.'
    try {
      const payload = (await response.json()) as { error?: string }
      if (payload.error) message = payload.error
    } catch {
      // ignore parse errors
    }
    throw new Error(message)
  }

  const blob = await response.blob()
  if (blob.type && blob.type !== 'application/pdf' && blob.size < 100) {
    throw new Error('The server did not return a PDF file.')
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'event-catalog.pdf'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
