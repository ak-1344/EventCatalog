import { readFile } from 'node:fs/promises'
import path from 'node:path'
import chromium from '@sparticuz/chromium'
import { chromium as playwrightCore } from 'playwright-core'
import type { EventRecord, PdfOrientation, PdfRequest } from '@/lib/events/types'
import { AppError } from '@/lib/events/errors'
import { buildCatalogHtml } from './html'
import { pdfTitle, preparePdfDataset } from './dataset'

async function loadFontDataUri(): Promise<string | undefined> {
  try {
    const file = path.join(process.cwd(), 'public', 'fonts', 'NotoSansDevanagari-Regular.ttf')
    const buffer = await readFile(file)
    return `data:font/ttf;base64,${buffer.toString('base64')}`
  } catch {
    return undefined
  }
}

async function launchBrowser() {
  if (process.env.VERCEL) {
    const executablePath = await chromium.executablePath()
    return playwrightCore.launch({
      args: chromium.args,
      executablePath,
      headless: true,
    })
  }

  const { chromium: localChromium } = await import('playwright')
  return localChromium.launch({ headless: true })
}

export async function renderCatalogPdf(events: EventRecord[], request: PdfRequest): Promise<Buffer> {
  const unique = preparePdfDataset(events)
  const orientation: PdfOrientation = request.orientation === 'portrait' ? 'portrait' : 'landscape'
  const generatedOn = new Date().toISOString().slice(0, 10)
  const fontDataUri = await loadFontDataUri()
  const html = buildCatalogHtml({
    title: pdfTitle(request),
    events: unique,
    orientation,
    generatedOn,
    fontDataUri,
  })

  let browser
  try {
    browser = await launchBrowser()
  } catch (error) {
    throw new AppError(
      `PDF renderer could not start. ${error instanceof Error ? error.message : 'Chromium is unavailable.'}`,
      'PDF_RUNTIME',
    )
  }

  try {
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
    const pdf = await page.pdf({
      format: 'A4',
      landscape: orientation === 'landscape',
      printBackground: true,
      margin: {
        top: orientation === 'landscape' ? '10mm' : '12mm',
        right: orientation === 'landscape' ? '10mm' : '8mm',
        bottom: orientation === 'landscape' ? '12mm' : '14mm',
        left: orientation === 'landscape' ? '10mm' : '8mm',
      },
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate:
        '<div style="font-size:8px;width:100%;text-align:right;padding:0 12mm;font-family:Arial,sans-serif;color:#5b6b80;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    })
    return Buffer.from(pdf)
  } catch (error) {
    throw new AppError(error instanceof Error ? error.message : 'PDF generation failed.', 'PDF_RENDER')
  } finally {
    await browser.close()
  }
}
