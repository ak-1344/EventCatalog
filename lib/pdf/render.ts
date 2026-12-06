import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { EventRecord, PdfOrientation, PdfRequest } from '@/lib/events/types'
import { AppError } from '@/lib/events/errors'
import { buildCatalogHtml } from './html'
import { pdfTitle, preparePdfDataset } from './dataset'

async function loadFontDataUri(): Promise<string | undefined> {
  const candidates = [
    path.join(process.cwd(), 'public/fonts/NotoSansDevanagari-Regular.ttf'),
    path.join(
      process.cwd(),
      'node_modules/@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff',
    ),
  ]

  for (const file of candidates) {
    try {
      const buffer = await readFile(file)
      const mime = file.endsWith('.woff') ? 'font/woff' : 'font/ttf'
      return `data:${mime};base64,${buffer.toString('base64')}`
    } catch {
      // try next candidate
    }
  }
  return undefined
}

async function launchBrowser() {
  if (process.env.VERCEL) {
    try {
      const chromiumModule = await import('@sparticuz/chromium')
      const chromium = chromiumModule.default ?? chromiumModule
      const { chromium: playwright } = await import('playwright-core')
      return playwright.launch({
        args: chromium.args,
        executablePath: await chromium.executablePath(),
        headless: true,
      })
    } catch {
      // Fall through to local Playwright.
    }
  }

  const { chromium } = await import('playwright')
  return chromium.launch({ headless: true })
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
  } catch {
    throw new AppError(
      'PDF generation requires Playwright Chromium. Run `pnpm exec playwright install chromium` on the server, or configure @sparticuz/chromium for serverless.',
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
