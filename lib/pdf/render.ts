import { readFile } from 'node:fs/promises'
import path from 'node:path'
import 'regenerator-runtime/runtime'
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { formatEventDateTime } from '@/lib/date-utils'
import { AppError } from '@/lib/events/errors'
import type { EventRecord, PdfOrientation, PdfRequest } from '@/lib/events/types'
import { pdfTitle, preparePdfDataset } from './dataset'

const A4 = { portrait: [595.28, 841.89] as const, landscape: [841.89, 595.28] as const }
export const pdfHeaders = ['Sr. No.', 'Village Name', 'Person Incharge', 'Phone Number', 'Event Info', 'Additional Details', 'Date']

function wrapText(value: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = value.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  if (!words.length) return ['—']
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) { line = candidate; continue }
    if (line) lines.push(line)
    if (font.widthOfTextAtSize(word, size) <= maxWidth) { line = word; continue }
    let fragment = ''
    for (const character of Array.from(word)) {
      if (font.widthOfTextAtSize(`${fragment}${character}`, size) > maxWidth && fragment) { lines.push(fragment); fragment = character } else fragment += character
    }
    line = fragment
  }
  if (line) lines.push(line)
  return lines
}

function drawLines(page: PDFPage, lines: string[], x: number, y: number, font: PDFFont, size: number, lineHeight: number) {
  lines.forEach((line, index) => page.drawText(line, { x, y: y - index * lineHeight, font, size, color: rgb(0.09, 0.15, 0.23) }))
}

function columnsFor(orientation: PdfOrientation, width: number) {
  const ratios = orientation === 'landscape' ? [0.05, 0.13, 0.13, 0.13, 0.26, 0.18, 0.12] : [0.06, 0.12, 0.12, 0.12, 0.24, 0.2, 0.14]
  return ratios.map((ratio) => ratio * width)
}

export async function renderCatalogPdf(events: EventRecord[], request: PdfRequest): Promise<Buffer> {
  const orientation: PdfOrientation = request.orientation === 'portrait' ? 'portrait' : 'landscape'
  const [pageWidth, pageHeight] = A4[orientation]
  const margin = orientation === 'landscape' ? 28 : 25
  const fontSize = orientation === 'landscape' ? 7 : 6.4
  const headerFontSize = orientation === 'landscape' ? 7.2 : 6.5
  const lineHeight = fontSize * 1.35
  const padding = 3.5
  const columns = columnsFor(orientation, pageWidth - margin * 2)
  let fontBytes: Buffer
  try { fontBytes = await readFile(path.join(process.cwd(), 'public', 'fonts', 'NotoSansDevanagari-Regular.ttf')) } catch { throw new AppError('The Noto Sans Devanagari font is unavailable to the PDF renderer.', 'PDF_RUNTIME') }

  const document = await PDFDocument.create()
  document.registerFontkit(fontkit)
  const font = await document.embedFont(fontBytes, { subset: true })
  const records = preparePdfDataset(events)
  const title = pdfTitle(request)
  const generatedOn = new Date().toISOString().slice(0, 10)
  let page!: PDFPage
  let y = 0

  const addPage = () => {
    page = document.addPage([pageWidth, pageHeight])
    y = pageHeight - margin
    page.drawText(title, { x: margin, y, font, size: orientation === 'landscape' ? 15 : 13, color: rgb(0.05, 0.13, 0.25) })
    page.drawText(generatedOn, { x: pageWidth - margin - font.widthOfTextAtSize(generatedOn, 7), y: y + 2, font, size: 7, color: rgb(0.36, 0.42, 0.5) })
    y -= orientation === 'landscape' ? 22 : 20
    const headerHeight = headerFontSize * 1.55 + padding * 2
    let x = margin
    pdfHeaders.forEach((header, index) => {
      const width = columns[index]
      page.drawRectangle({ x, y: y - headerHeight, width, height: headerHeight, color: rgb(0.93, 0.95, 0.97), borderColor: rgb(0.3, 0.37, 0.45), borderWidth: 0.45 })
      drawLines(page, wrapText(header, font, headerFontSize, width - padding * 2), x + padding, y - padding - headerFontSize, font, headerFontSize, headerFontSize * 1.2)
      x += width
    })
    y -= headerHeight
  }

  addPage()
  if (!records.length) page.drawText('No events', { x: margin, y: y - 18, font, size: 10, color: rgb(0.36, 0.42, 0.5) })
  for (const [index, event] of records.entries()) {
    const cells = [String(index + 1), event.village_name, event.person_incharge, event.phone_numbers.join(', '), event.event_information, event.additional_details?.trim() || '—', formatEventDateTime(event.event_date, event.event_time, 'en')]
    const lines = cells.map((cell, cellIndex) => wrapText(cell, font, fontSize, columns[cellIndex] - padding * 2))
    const rowHeight = Math.max(...lines.map((cellLines) => cellLines.length * lineHeight)) + padding * 2
    if (y - rowHeight < margin + 14) addPage()
    let x = margin
    lines.forEach((cellLines, cellIndex) => {
      const width = columns[cellIndex]
      page.drawRectangle({ x, y: y - rowHeight, width, height: rowHeight, borderColor: rgb(0.3, 0.37, 0.45), borderWidth: 0.45 })
      drawLines(page, cellLines, x + padding, y - padding - fontSize, font, fontSize, lineHeight)
      x += width
    })
    y -= rowHeight
  }
  document.getPages().forEach((currentPage, index, pages) => {
    const label = `${index + 1} / ${pages.length}`
    currentPage.drawText(label, { x: pageWidth - margin - font.widthOfTextAtSize(label, 7), y: 12, font, size: 7, color: rgb(0.36, 0.42, 0.5) })
  })
  return Buffer.from(await document.save())
}
