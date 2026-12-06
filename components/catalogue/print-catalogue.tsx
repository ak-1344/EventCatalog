'use client'

import { useEffect } from 'react'
import type { EventRecord, PdfOrientation } from '@/lib/events/types'

export function PrintCatalogue({ events, orientation, title }: { events: EventRecord[]; orientation: PdfOrientation; title: string }) {
  useEffect(() => {
    const print = async () => {
      await document.fonts.ready
      window.print()
    }
    void print()
  }, [])

  return (
    <main className={`print-document ${orientation}`}>
      <style>{`
        .print-document { margin: 0 auto; max-width: 1120px; padding: 24px; color: #17253a; font-family: var(--hindi-sans), Arial, sans-serif; }
        .print-document h1 { margin: 0 0 20px; font-size: 24px; }
        .print-document table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 11px; }
        .print-document th, .print-document td { border: 1px solid #4b5d73; padding: 7px; text-align: left; vertical-align: top; overflow-wrap: anywhere; line-height: 1.4; }
        .print-document th { background: #edf1f6; font-weight: 700; }
        .print-document th:nth-child(1), .print-document td:nth-child(1) { width: 5%; }
        .print-document th:nth-child(2), .print-document td:nth-child(2), .print-document th:nth-child(3), .print-document td:nth-child(3), .print-document th:nth-child(4), .print-document td:nth-child(4) { width: 13%; }
        .print-document th:nth-child(5), .print-document td:nth-child(5) { width: 24%; }
        .print-document th:nth-child(6), .print-document td:nth-child(6) { width: 18%; }
        .print-document th:nth-child(7), .print-document td:nth-child(7) { width: 14%; }
        .print-help { margin: 0 0 18px; color: #4b5d73; font-size: 13px; }
        .print-button { margin-bottom: 18px; border: 0; border-radius: 6px; padding: 10px 14px; background: #1d3b67; color: white; font-weight: 700; cursor: pointer; }
        @media print { @page { size: A4 ${orientation}; margin: 10mm; } .print-document { max-width: none; padding: 0; } .print-button, .print-help { display: none; } .print-document table { font-size: 8px; } .print-document th, .print-document td { padding: 4px; } .print-document thead { display: table-header-group; } .print-document tr { break-inside: avoid; page-break-inside: avoid; } }
      `}</style>
      <button className="print-button" onClick={() => window.print()}>Print / Save as PDF</button>
      <p className="print-help">In the print window, set Destination to “Save as PDF”.</p>
      <h1>{title}</h1>
      <table>
        <thead><tr><th>Sr. No.</th><th>Village Name</th><th>Person Incharge</th><th>Phone Number</th><th>Event Info</th><th>Additional Details</th><th>Date</th></tr></thead>
        <tbody>{events.map((event, index) => <tr key={event.id}><td>{index + 1}</td><td>{event.village_name}</td><td>{event.person_incharge}</td><td>{event.phone_numbers.join(', ')}</td><td>{event.event_information}</td><td>{event.additional_details || '—'}</td><td>{event.event_date}{event.event_time ? ` ${event.event_time.slice(0, 5)}` : ''}</td></tr>)}</tbody>
      </table>
    </main>
  )
}
