'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowDownUp, CalendarDays, ChevronRight, ClipboardList, LayoutDashboard, Plus } from 'lucide-react'
import { useApp } from '@/app/providers'
import { EmptyState } from '@/components/layout/empty-state'
import { PageHeading } from '@/components/layout/page-heading'
import { formatEventDate } from '@/lib/date-utils'
import type { EventRecord, VillageStatistic } from '@/lib/events/types'
import { buttonPrimary } from '@/lib/ui'

export function DashboardView({
  totalEvents,
  totalVillages,
  villages,
  recent,
  error,
}: {
  totalEvents: number
  totalVillages: number
  villages: VillageStatistic[]
  recent: EventRecord[]
  error?: string
}) {
  const { language, t } = useApp()
  const [sort, setSort] = useState('count-desc')
  const locale = language === 'hi' ? 'hi' : 'en'

  const sorted = useMemo(() => {
    const copy = [...villages]
    copy.sort((a, b) => {
      if (sort === 'count-asc') return a.total_events - b.total_events
      if (sort === 'name-asc') return a.village_name.localeCompare(b.village_name, locale)
      if (sort === 'name-desc') return b.village_name.localeCompare(a.village_name, locale)
      return b.total_events - a.total_events
    })
    return copy
  }, [villages, sort, locale])

  return (
    <>
      <PageHeading
        eyebrow={language === 'hi' ? 'सारांश' : 'OVERVIEW'}
        title={t.dashboard}
        description={t.overview}
        action={
          <Link className={buttonPrimary} href="/events/new">
            <Plus className="size-4" />
            {t.create}
          </Link>
        }
      />
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-destructive" role="alert">
          {error}
        </div>
      )}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard
          icon={<ClipboardList className="size-5" />}
          label={t.totalEvents}
          value={totalEvents}
          hint={language === 'hi' ? 'पंजीकृत कार्यक्रम' : 'Registered records'}
          tone="blue"
        />
        <StatCard
          icon={<LayoutDashboard className="size-5" />}
          label={t.totalVillages}
          value={totalVillages}
          hint={language === 'hi' ? 'अद्वितीय गांव' : 'Unique villages'}
          tone="teal"
        />
      </div>
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-semibold">{t.villageStats}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {language === 'hi' ? 'प्रत्येक गांव में आयोजित कार्यक्रमों की संख्या' : 'Event counts grouped by village'}
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <ArrowDownUp className="size-4" />
            <span className="sr-only">{t.sort}</span>
            <select
              className="rounded-lg border border-input bg-card px-2.5 py-2 text-xs text-foreground"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="count-desc">{language === 'hi' ? 'कार्यक्रम: अधिक से कम' : 'Events: high to low'}</option>
              <option value="count-asc">{language === 'hi' ? 'कार्यक्रम: कम से अधिक' : 'Events: low to high'}</option>
              <option value="name-asc">{language === 'hi' ? 'गांव: अ से ज्ञ' : 'Village: A to Z'}</option>
              <option value="name-desc">{language === 'hi' ? 'गांव: ज्ञ से अ' : 'Village: Z to A'}</option>
            </select>
          </label>
        </div>
        <div className="divide-y divide-border">
          {sorted.length === 0 ? (
            <EmptyState label={t.noEvents} />
          ) : (
            sorted.map((village, index) => (
              <Link
                key={village.village_key}
                href={`/manage-events?village=${encodeURIComponent(village.village_name)}`}
                className="group flex w-full items-center gap-4 px-5 py-3.5 text-left transition hover:bg-muted/50 sm:px-6"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold group-hover:text-primary">{village.village_name}</span>
                </span>
                <span className="mr-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                  {village.total_events}{' '}
                  <span className="font-normal">{language === 'hi' ? 'कार्यक्रम' : 'events'}</span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground sm:px-6">
          <span>
            {sorted.length} {language === 'hi' ? 'गांव सूचीबद्ध' : 'villages listed'}
          </span>
          <Link href="/manage-events" className="font-semibold text-primary hover:underline">
            {t.viewAll} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
      <section className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">{t.recent}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {language === 'hi' ? 'नवीनतम रिकॉर्ड' : 'Latest records in the catalogue'}
            </p>
          </div>
          <Link className="text-xs font-semibold text-primary hover:underline" href="/manage-events">
            {t.viewAll}
          </Link>
        </div>
        <div className="flex flex-col divide-y divide-border">
          {recent.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">{t.emptyVillageHint}</p>
          ) : (
            recent.map((event) => (
              <div key={event.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                  <CalendarDays className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {event.village_name}{' '}
                    <span className="font-normal text-muted-foreground">· {event.person_incharge}</span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{event.event_information}</p>
                </div>
                <time className="shrink-0 text-xs text-muted-foreground" dateTime={event.event_date}>
                  {formatEventDate(event.event_date, language)}
                </time>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  )
}

function StatCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode
  label: string
  value: number
  hint: string
  tone: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-4xl font-bold tracking-tight">{value.toLocaleString('en-IN')}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
        <span
          className={`grid size-11 place-items-center rounded-xl ${
            tone === 'blue' ? 'bg-secondary text-primary' : 'bg-accent text-accent-foreground'
          }`}
        >
          {icon}
        </span>
      </div>
    </div>
  )
}
