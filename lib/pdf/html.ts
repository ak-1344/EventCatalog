import { formatEventDateTime } from '@/lib/date-utils'
import type { EventRecord, PdfOrientation } from '@/lib/events/types'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function buildCatalogHtml(options: {
  title: string
  events: EventRecord[]
  orientation: PdfOrientation
  generatedOn: string
  fontDataUri?: string
}): string {
  const { title, events, orientation, generatedOn, fontDataUri } = options
  const isLandscape = orientation === 'landscape'
  const fontFace = fontDataUri
    ? `@font-face {
        font-family: 'Noto Sans Devanagari';
        src: url('${fontDataUri}') format('truetype');
        font-weight: 400 700;
        font-style: normal;
        font-display: block;
      }`
    : ''

  const rows =
    events.length === 0
      ? `<tr><td colspan="7" class="empty">No events</td></tr>`
      : events
          .map((event, index) => {
            const phones = event.phone_numbers.join(', ')
            const details = event.additional_details?.trim() ? event.additional_details : '—'
            const date = formatEventDateTime(event.event_date, event.event_time, 'en')
            return `<tr>
              <td class="serial">${index + 1}</td>
              <td>${escapeHtml(event.village_name)}</td>
              <td>${escapeHtml(event.person_incharge)}</td>
              <td>${escapeHtml(phones)}</td>
              <td>${escapeHtml(event.event_information)}</td>
              <td>${escapeHtml(details)}</td>
              <td class="date">${escapeHtml(date)}</td>
            </tr>`
          })
          .join('')

  return `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="utf-8"/>
  <title>${escapeHtml(title)}</title>
  <style>
    ${fontFace}
    @page {
      size: A4 ${isLandscape ? 'landscape' : 'portrait'};
      margin: ${isLandscape ? '10mm 10mm 14mm' : '12mm 8mm 16mm'};
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      font-family: 'Noto Sans Devanagari', 'Noto Sans', Arial, sans-serif;
      color: #17253a;
      font-size: ${isLandscape ? '9.5px' : '8.4px'};
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 8px;
    }
    h1 {
      margin: 0;
      font-size: ${isLandscape ? '16px' : '14px'};
      font-weight: 700;
    }
    .meta { font-size: 8px; color: #5b6b80; }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    thead { display: table-header-group; }
    th, td {
      border: 0.6px solid #4b5d73;
      padding: ${isLandscape ? '5px 6px' : '4px 5px'};
      vertical-align: top;
      word-wrap: break-word;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
      line-height: 1.35;
    }
    th {
      background: #edf1f6;
      font-weight: 700;
      text-align: left;
      font-size: ${isLandscape ? '9px' : '8px'};
    }
    .serial { width: 6%; text-align: center; }
    .date { width: ${isLandscape ? '11%' : '12%'}; }
    col.sr { width: ${isLandscape ? '5%' : '6%'}; }
    col.village { width: ${isLandscape ? '13%' : '12%'}; }
    col.person { width: ${isLandscape ? '13%' : '12%'}; }
    col.phone { width: ${isLandscape ? '13%' : '12%'}; }
    col.info { width: ${isLandscape ? '26%' : '24%'}; }
    col.details { width: ${isLandscape ? '18%' : '20%'}; }
    col.date { width: ${isLandscape ? '12%' : '14%'}; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    .empty { text-align: center; padding: 24px; color: #5b6b80; }
    .footer {
      position: running(pageFooter);
      text-align: right;
      font-size: 8px;
      color: #5b6b80;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(title)}</h1>
    <div class="meta">${escapeHtml(generatedOn)}</div>
  </div>
  <table>
    <colgroup>
      <col class="sr"/>
      <col class="village"/>
      <col class="person"/>
      <col class="phone"/>
      <col class="info"/>
      <col class="details"/>
      <col class="date"/>
    </colgroup>
    <thead>
      <tr>
        <th>Sr. No.</th>
        <th>Village Name</th>
        <th>Person Incharge</th>
        <th>Phone Number</th>
        <th>Event Info</th>
        <th>Additional Details</th>
        <th>Date</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`
}
