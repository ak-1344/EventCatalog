'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, ClipboardList, Download, FileDown, Filter, LayoutDashboard } from 'lucide-react'
import { loadCatalogueEventsAction, loadVillagesAction } from '@/app/actions/events'
import { useApp } from '@/app/providers'
import { PageHeading } from '@/components/layout/page-heading'
import { Spinner } from '@/components/ui/spinner'
import { Toast, type ToastState } from '@/components/ui/toast'
import { downloadCatalogPdf } from '@/lib/pdf/download'
import type { EventRecord, PdfMode, PdfOrientation, VillageStatistic } from '@/lib/events/types'
import { buttonPrimary, inputClass } from '@/lib/ui'

export function CatalogueView({
  initialVillages,
  previewEvents,
}: {
  initialVillages: VillageStatistic[]
  previewEvents: EventRecord[]
}) {
  const { language, t } = useApp()
  const [mode, setMode] = useState<PdfMode>('all')
  const [orientation, setOrientation] = useState<PdfOrientation>('landscape')
  const [village, setVillage] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [selectedVillages, setSelectedVillages] = useState<string[]>([])
  const [villages, setVillages] = useState(initialVillages)
  const [records, setRecords] = useState(previewEvents)
  const [generating, setGenerating] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)

  const request = useMemo(
    () => ({
      mode,
      orientation,
      village: mode === 'filtered' ? village : undefined,
      start: mode === 'filtered' ? start : undefined,
      end: mode === 'filtered' ? end : undefined,
      villages: mode === 'village' ? [...new Set(selectedVillages)] : undefined,
    }),
    [mode, orientation, village, start, end, selectedVillages],
  )

  useEffect(() => {
    let cancelled = false
    const refreshPreview = async () => {
      const [catalogue, villageList] = await Promise.all([
        loadCatalogueEventsAction(request),
        loadVillagesAction(),
      ])
      if (cancelled) return
      if (villageList.ok) setVillages(villageList.villages)
      if (!catalogue.ok) {
        setToast({ message: catalogue.error, type: 'error' })
        return
      }
      setRecords(catalogue.events)
    }
    void refreshPreview()
    return () => {
      cancelled = true
    }
  }, [request])

  const download = async () => {
    if (generating) return
    setGenerating(true)
    try {
      const catalogue = await loadCatalogueEventsAction(request)
      if (!catalogue.ok) {
        setToast({ message: catalogue.error, type: 'error' })
        return
      }
      setRecords(catalogue.events)
      if (catalogue.events.length === 0) {
        setToast({ message: t.pdfEmpty, type: 'error' })
        return
      }
      await downloadCatalogPdf(request)
    } catch (error) {
      setToast({
        message: error instanceof Error ? error.message : t.pdfFailed,
        type: 'error',
      })
    } finally {
      setGenerating(false)
    }
  }

  const toggleVillage = (name: string) => {
    setSelectedVillages((items) => (items.includes(name) ? items.filter((item) => item !== name) : [...items, name]))
  }

  return (
    <>
      <PageHeading
        eyebrow={language === 'hi' ? 'प्रकाशन' : 'EXPORT'}
        title={t.catalogue}
        description={
          language === 'hi'
            ? 'कार्यक्रम अभिलेखों को सीधे डाउनलोड होने वाली PDF सूची में बदलें।'
            : 'Generate a downloadable PDF catalogue directly from the database.'
        }
      />
      <div className="mb-5 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex sm:items-center sm:gap-3 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <FileDown className="size-5" />
        </span>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:mt-0">
          {language === 'hi'
            ? 'PDF सर्वर पर बनेगा और फ़ाइल सीधे डाउनलोड होगी। ब्राउज़र प्रिंट संवाद का उपयोग नहीं होता।'
            : 'The PDF is generated on the server and downloaded as a file. The browser print dialog is not used.'}
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {(
          [
            { key: 'all' as const, title: t.allPdf, description: language === 'hi' ? 'बिना फ़िल्टर पूरे अभिलेख का निर्यात करें।' : 'Export every event record without filters.', icon: ClipboardList },
            { key: 'filtered' as const, title: t.filteredPdf, description: language === 'hi' ? 'गांव और दिनांक सीमा चुनें।' : 'Choose a village and date range.', icon: Filter },
            { key: 'village' as const, title: t.villagePdf, description: language === 'hi' ? 'एक या अधिक गांव चुनें।' : 'Select one or more villages.', icon: LayoutDashboard },
          ]
        ).map(({ key, title, description, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            aria-pressed={mode === key}
            className={`rounded-xl border p-4 text-left transition sm:p-5 ${
              mode === key ? 'border-primary bg-primary/[0.035] ring-1 ring-primary/25' : 'border-border bg-card hover:border-primary/40'
            }`}
          >
            <div className="flex items-start justify-between">
              <span className={`grid size-10 place-items-center rounded-lg ${mode === key ? 'bg-primary text-primary-foreground' : 'bg-muted text-secondary-foreground'}`}>
                <Icon className="size-[18px]" />
              </span>
              <span className={`mt-1 grid size-5 place-items-center rounded-full border ${mode === key ? 'border-primary bg-primary text-primary-foreground' : 'border-input'}`}>
                {mode === key && <Check className="size-3" />}
              </span>
            </div>
            <h2 className="mt-4 text-sm font-semibold">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
          </button>
        ))}
      </div>
      <section className="mt-4 rounded-xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-sm font-semibold">{t.orientation}</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {(['portrait', 'landscape'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={orientation === value}
              onClick={() => setOrientation(value)}
              className={`rounded-lg border px-4 py-3 text-left text-sm ${
                orientation === value ? 'border-primary bg-primary/5 font-semibold' : 'border-border'
              }`}
            >
              {value === 'portrait' ? t.portrait : t.landscape}
            </button>
          ))}
        </div>
      </section>
      {mode === 'filtered' && (
        <section className="mt-4 rounded-xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-sm font-semibold">{t.filteredPdf}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-medium">
              {t.filterVillage}
              <select className={`${inputClass} mt-1.5`} value={village} onChange={(event) => setVillage(event.target.value)}>
                <option value="">{t.all}</option>
                {villages.map((item) => (
                  <option key={item.village_key} value={item.village_name}>
                    {item.village_name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-medium">
              {t.start}
              <input type="date" className={`${inputClass} mt-1.5`} value={start} onChange={(event) => setStart(event.target.value)} />
            </label>
            <label className="text-xs font-medium">
              {t.end}
              <input type="date" className={`${inputClass} mt-1.5`} value={end} onChange={(event) => setEnd(event.target.value)} />
            </label>
          </div>
        </section>
      )}
      {mode === 'village' && (
        <section className="mt-4 rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">{t.selectVillages}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedVillages.length
                  ? `${t.selected}: ${selectedVillages.join(', ')}`
                  : language === 'hi'
                    ? 'कोई चयन नहीं · सभी गांव शामिल होंगे'
                    : 'No selection · all villages included'}
              </p>
            </div>
            <button
              className="text-xs font-semibold text-primary"
              onClick={() =>
                setSelectedVillages(selectedVillages.length === villages.length ? [] : villages.map((item) => item.village_name))
              }
            >
              {selectedVillages.length === villages.length
                ? language === 'hi'
                  ? 'चयन हटाएं'
                  : 'Clear'
                : language === 'hi'
                  ? 'सभी चुनें'
                  : 'Select all'}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {villages.map((item) => (
              <label key={item.village_key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3 py-2.5 hover:bg-muted/50">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={selectedVillages.includes(item.village_name)}
                  onChange={() => toggleVillage(item.village_name)}
                />
                <span className="text-sm">{item.village_name}</span>
              </label>
            ))}
          </div>
        </section>
      )}
      <section className="mt-4 rounded-xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold">{language === 'hi' ? 'PDF पूर्वावलोकन' : 'PDF preview'}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {records.length} {t.records} · {mode === 'all' ? t.allEvents : mode === 'filtered' ? t.filteredPdf : t.villagePdf}
            </p>
          </div>
          <button onClick={() => void download()} disabled={generating} className={buttonPrimary}>
            {generating ? <Spinner /> : <Download className="size-4" />}
            {generating ? t.generatingPdf : t.downloadPdf}
          </button>
        </div>
        <div className="overflow-x-auto p-4 sm:p-5">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="bg-muted">
                {[t.serial, t.village, t.personShort, t.phonesShort, t.eventInfo, t.additional, t.date].map((label) => (
                  <th key={label} className="border border-border px-2 py-2 text-[10px] font-bold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 5).map((event, index) => (
                <tr key={event.id}>
                  {[
                    String(index + 1),
                    event.village_name,
                    event.person_incharge,
                    event.phone_numbers.join(', '),
                    event.event_information,
                    event.additional_details || '—',
                    event.event_date,
                  ].map((value, cell) => (
                    <td key={cell} className="max-w-[140px] border border-border px-2 py-2 text-[10px] leading-relaxed text-secondary-foreground">
                      <span className="line-clamp-2">{value}</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {records.length > 5 && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              + {records.length - 5} {language === 'hi' ? 'और रिकॉर्ड PDF में' : 'more records in the PDF'}
            </p>
          )}
          {!records.length && <p className="py-8 text-center text-sm text-muted-foreground">{t.pdfEmpty}</p>}
        </div>
      </section>
      <Toast toast={toast} close={() => setToast(null)} />
    </>
  )
}
