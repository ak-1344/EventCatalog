'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { deleteEventAction, listEventsAction, loadVillagesAction } from '@/app/actions/events'
import { useApp } from '@/app/providers'
import { EmptyState } from '@/components/layout/empty-state'
import { PageHeading } from '@/components/layout/page-heading'
import { Spinner } from '@/components/ui/spinner'
import { Toast, type ToastState } from '@/components/ui/toast'
import { formatEventDate } from '@/lib/date-utils'
import type { EventListResult, EventRecord, EventSortKey, VillageStatistic } from '@/lib/events/types'
import { buttonPrimary, buttonSecondary, inputClass } from '@/lib/ui'

const SORT_KEYS: Array<[EventSortKey, string]> = [
  ['village_name', 'village'],
  ['person_incharge', 'person'],
  ['phone_numbers', 'phones'],
  ['event_information', 'information'],
  ['additional_details', 'details'],
  ['event_date', 'date'],
]

export function ManageEvents({
  initialVillage = '',
  initialResult,
  initialVillages,
}: {
  initialVillage?: string
  initialResult: EventListResult
  initialVillages: VillageStatistic[]
}) {
  const { language, t } = useApp()
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [debounced, setDebounced] = useState('')
  const [village, setVillage] = useState(initialVillage)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [sort, setSort] = useState<{ key: EventSortKey; dir: 'asc' | 'desc' }>({
    key: 'event_date',
    dir: 'desc',
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [result, setResult] = useState(initialResult)
  const [villages, setVillages] = useState(initialVillages)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<EventRecord | null>(null)
  const [pendingDelete, setPendingDelete] = useState<EventRecord | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState<ToastState>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    const response = await listEventsAction({
      search: debounced,
      village,
      start,
      end,
      sort: sort.key,
      dir: sort.dir,
      page,
      pageSize,
    })
    if (!response.ok) {
      setError(response.error)
      setLoading(false)
      return
    }
    setResult(response.result)
    setLoading(false)
  }, [debounced, village, start, end, sort, page, pageSize])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    void loadVillagesAction().then((response) => {
      if (response.ok) setVillages(response.villages)
    })
  }, [result.total])

  const headers = useMemo(
    () =>
      SORT_KEYS.map(([key]) => {
        const labels: Record<EventSortKey, string> = {
          village_name: language === 'hi' ? 'गांव का नाम' : 'Village name',
          person_incharge: t.personShort,
          phone_numbers: t.phonesShort,
          event_information: t.eventInfo,
          additional_details: t.additional,
          event_date: t.date,
        }
        return [key, labels[key]] as const
      }),
    [language, t],
  )

  const clear = () => {
    setSearch('')
    setDebounced('')
    setVillage('')
    setStart('')
    setEnd('')
    setPage(1)
    router.replace('/manage-events')
  }

  const sortBy = (key: EventSortKey) => {
    setSort((current) => ({
      key,
      dir: current.key === key && current.dir === 'asc' ? 'desc' : 'asc',
    }))
    setPage(1)
  }

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return
    setDeleting(true)
    const response = await deleteEventAction(pendingDelete.id)
    setDeleting(false)
    if (!response.ok) {
      setToast({ message: response.error, type: 'error' })
      return
    }
    setToast({ message: t.deleteSuccess, type: 'success' })
    setPendingDelete(null)
    if (selected?.id === pendingDelete.id) setSelected(null)
    await load()
    router.refresh()
  }

  const currentPage = Math.min(page, result.pageCount)

  return (
    <>
      <PageHeading
        eyebrow={language === 'hi' ? 'अभिलेख' : 'RECORDS'}
        title={t.manage}
        description={`${result.total} ${t.records}`}
        action={
          <Link className={buttonPrimary} href="/events/new">
            <Plus className="size-4" />
            {t.create}
          </Link>
        }
      />
      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-destructive">
          <span>{error}</span>
          <button className={buttonSecondary} onClick={() => void load()}>
            {t.retry}
          </button>
        </div>
      )}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className={`${inputClass} pl-9`}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder={t.search}
            aria-label={t.search}
          />
          {search && (
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              onClick={() => {
                setSearch('')
                setPage(1)
              }}
              aria-label={t.clear}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <button
          className={`${buttonSecondary} sm:hidden`}
          onClick={() => setFiltersOpen((open) => !open)}
          type="button"
        >
          <Filter className="size-4" />
          {t.filters}
        </button>
        <div className={`${filtersOpen ? 'grid' : 'hidden'} gap-2 sm:grid sm:grid-cols-2 xl:grid-cols-[1.2fr_1fr_1fr_auto]`}>
          <label className="relative">
            <span className="sr-only">{t.filterVillage}</span>
            <select
              className={inputClass}
              value={village}
              onChange={(event) => {
                setVillage(event.target.value)
                setPage(1)
              }}
            >
              <option value="">
                {t.filterVillage}: {t.all}
              </option>
              {villages.map((item) => (
                <option value={item.village_name} key={item.village_key}>
                  {item.village_name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 size-4 text-muted-foreground" />
          </label>
          <label>
            <span className="sr-only">{t.start}</span>
            <input
              aria-label={t.start}
              type="date"
              className={inputClass}
              value={start}
              onChange={(event) => {
                setStart(event.target.value)
                setPage(1)
              }}
            />
          </label>
          <label>
            <span className="sr-only">{t.end}</span>
            <input
              aria-label={t.end}
              type="date"
              className={inputClass}
              value={end}
              onChange={(event) => {
                setEnd(event.target.value)
                setPage(1)
              }}
            />
          </label>
          <button className={`${buttonSecondary} whitespace-nowrap`} onClick={clear} type="button">
            <Filter className="size-4" />
            {t.clearFilters}
          </button>
        </div>
      </div>
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5 sm:px-5">
          <p className="text-sm font-semibold">
            {result.total} <span className="font-normal text-muted-foreground">{t.resultCount}</span>
          </p>
          <span className="hidden text-xs text-muted-foreground sm:block">{t.sortHint}</span>
          {loading && <Spinner />}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead className="sticky top-0 bg-muted/80">
              <tr>
                <th className="w-[76px] px-4 py-3 text-[11px] font-semibold text-muted-foreground">{t.serial}</th>
                {headers.map(([key, label]) => (
                  <th key={key} className="px-3 py-3 text-[11px] font-semibold text-muted-foreground">
                    <button onClick={() => sortBy(key)} className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-primary">
                      {label}
                      {sort.key === key ? (
                        sort.dir === 'asc' ? (
                          <ArrowUp className="size-3 text-primary" />
                        ) : (
                          <ArrowDown className="size-3 text-primary" />
                        )
                      ) : (
                        <ArrowDownUp className="size-3 opacity-40" />
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {result.events.map((event, index) => (
                <tr key={event.id} className="align-top transition hover:bg-muted/30">
                  <td className="px-4 py-4 text-xs text-muted-foreground">
                    {(currentPage - 1) * pageSize + index + 1}
                  </td>
                  <td className="max-w-[150px] px-3 py-4">
                    <p className="text-sm font-semibold">{event.village_name}</p>
                  </td>
                  <td className="max-w-[140px] px-3 py-4 text-sm">{event.person_incharge}</td>
                  <td className="max-w-[145px] px-3 py-4 text-xs leading-5 text-secondary-foreground">
                    {event.phone_numbers.map((phone) => (
                      <span className="block" key={phone}>
                        {phone}
                      </span>
                    ))}
                  </td>
                  <td className="max-w-[230px] px-3 py-4">
                    <p className="line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-secondary-foreground">
                      {event.event_information}
                    </p>
                  </td>
                  <td className="max-w-[180px] px-3 py-4 text-xs leading-relaxed text-secondary-foreground">
                    {event.additional_details || t.noAdditional}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4">
                    <p className="text-xs font-medium">{formatEventDate(event.event_date, language, 'dd MMM yyyy')}</p>
                    {event.event_time && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{event.event_time.slice(0, 5)}</p>
                    )}
                    <div className="mt-2 flex items-center gap-1">
                      <button
                        onClick={() => setSelected(event)}
                        aria-label={`${t.view}: ${event.village_name}`}
                        className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-primary"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                      <Link
                        href={`/events/${event.id}/edit`}
                        aria-label={`${t.edit}: ${event.village_name}`}
                        className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-primary"
                      >
                        <Pencil className="size-3.5" />
                      </Link>
                      <button
                        onClick={() => setPendingDelete(event)}
                        aria-label={`${t.delete}: ${event.village_name}`}
                        className="rounded p-1.5 text-muted-foreground hover:bg-red-50 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="divide-y divide-border md:hidden">
          {result.events.map((event, index) => (
            <article key={event.id} className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">
                    {t.serial} {(currentPage - 1) * pageSize + index + 1}
                  </p>
                  <h3 className="font-semibold">{event.village_name}</h3>
                  <p className="text-sm text-secondary-foreground">{event.person_incharge}</p>
                </div>
                <time className="text-xs text-muted-foreground">{formatEventDate(event.event_date, language)}</time>
              </div>
              <p className="text-xs">{event.phone_numbers.join(', ')}</p>
              <p className="whitespace-pre-line text-sm">{event.event_information}</p>
              <p className="text-xs text-muted-foreground">{event.additional_details || t.noAdditional}</p>
              <div className="flex gap-2">
                <button className={buttonSecondary} onClick={() => setSelected(event)}>
                  {t.view}
                </button>
                <Link className={buttonSecondary} href={`/events/${event.id}/edit`}>
                  {t.edit}
                </Link>
                <button className={buttonSecondary} onClick={() => setPendingDelete(event)}>
                  {t.delete}
                </button>
              </div>
            </article>
          ))}
        </div>
        {result.events.length === 0 && <EmptyState label={debounced || village || start || end ? t.noResults : t.noEvents} />}
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            {t.rowsPerPage}
            <select
              className="rounded-md border border-input bg-card px-2 py-1.5 text-xs text-foreground"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
            <span>
              · {result.total} {t.records}
            </span>
          </label>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs text-muted-foreground">
              {t.page} {currentPage} {t.of} {result.pageCount}
            </span>
            <div className="flex gap-1">
              <button
                className="grid size-9 place-items-center rounded-lg border border-border disabled:opacity-40"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
                aria-label={t.previous}
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                className="grid size-9 place-items-center rounded-lg border border-border disabled:opacity-40"
                disabled={currentPage >= result.pageCount}
                onClick={() => setPage(currentPage + 1)}
                aria-label={t.next}
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => setSelected(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-detail-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-card p-5 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t.view}</p>
                <h2 id="event-detail-title" className="mt-1 text-xl font-bold">
                  {selected.village_name}
                </h2>
              </div>
              <button className="rounded-lg p-2 hover:bg-muted" onClick={() => setSelected(null)} aria-label={t.close}>
                <X className="size-4" />
              </button>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                [t.eventDate, `${selected.event_date}${selected.event_time ? ` · ${selected.event_time.slice(0, 5)}` : ''}`],
                [t.person, selected.person_incharge],
                [t.phones, selected.phone_numbers.join(', ')],
                [t.info, selected.event_information],
                [t.details, selected.additional_details || '—'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-muted/70 p-3">
                  <dt className="mb-1 text-[11px] font-semibold text-muted-foreground">{label}</dt>
                  <dd className="whitespace-pre-line text-sm leading-relaxed">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex justify-end gap-2">
              <button className={buttonSecondary} onClick={() => setSelected(null)}>
                {t.close}
              </button>
              <Link href={`/events/${selected.id}/edit`} className={buttonPrimary}>
                <Pencil className="size-4" />
                {t.edit}
              </Link>
            </div>
          </section>
        </div>
      )}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={() => !deleting && setPendingDelete(null)}>
          <section
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="text-lg font-bold">{t.confirmDelete}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.deleteConfirm}</p>
            <p className="mt-3 text-sm font-medium">{pendingDelete.village_name}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button className={buttonSecondary} disabled={deleting} onClick={() => setPendingDelete(null)}>
                {t.cancel}
              </button>
              <button className={buttonPrimary} disabled={deleting} onClick={() => void confirmDelete()}>
                {deleting ? <Spinner /> : <Trash2 className="size-4" />}
                {deleting ? t.loading : t.delete}
              </button>
            </div>
          </section>
        </div>
      )}
      <Toast toast={toast} close={() => setToast(null)} />
    </>
  )
}
