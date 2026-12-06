'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Check, Plus } from 'lucide-react'
import { createEventAction, updateEventAction } from '@/app/actions/events'
import { useApp } from '@/app/providers'
import { PageHeading } from '@/components/layout/page-heading'
import { Spinner } from '@/components/ui/spinner'
import { Toast, type ToastState } from '@/components/ui/toast'
import { formatPhoneInput } from '@/lib/events/phones'
import type { EventRecord } from '@/lib/events/types'
import { eventFormSchema, toEventInput, type EventFormValues } from '@/lib/events/validation'
import { buttonPrimary, buttonSecondary, inputClass } from '@/lib/ui'

export function EventForm({ event }: { event?: EventRecord }) {
  const { language, t } = useApp()
  const router = useRouter()
  const [toast, setToast] = useState<ToastState>(null)
  const [saving, setSaving] = useState(false)
  const submitted = useRef(false)
  const edit = Boolean(event)

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema as z.ZodType<EventFormValues>),
    defaultValues: event
      ? {
          event_date: event.event_date,
          event_time: event.event_time?.slice(0, 5) ?? '',
          village_name: event.village_name,
          person_incharge: event.person_incharge,
          phone_input: formatPhoneInput(event.phone_numbers),
          event_information: event.event_information,
          additional_details: event.additional_details ?? '',
        }
      : {
          event_date: '',
          event_time: '',
          village_name: '',
          person_incharge: '',
          phone_input: '',
          event_information: '',
          additional_details: '',
        },
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = form

  const onSubmit = async (values: EventFormValues) => {
    if (saving || submitted.current) return
    submitted.current = true
    setSaving(true)
    try {
      const payload = toEventInput(values)
      const result = edit && event ? await updateEventAction(event.id, payload) : await createEventAction(payload)
      if (!result.ok) {
        setToast({ message: result.error, type: 'error' })
        submitted.current = false
        return
      }
      setToast({ message: edit ? t.updateSuccess : t.addSuccess, type: 'success' })
      if (!edit) reset()
      router.push('/manage-events')
      router.refresh()
    } catch {
      setToast({ message: t.saveFailed, type: 'error' })
      submitted.current = false
    } finally {
      setSaving(false)
    }
  }

  const errorText = (name: keyof EventFormValues) => {
    const error = errors[name]
    if (!error) return null
    const message =
      error.message === 'required'
        ? t.required
        : error.message === 'phone'
          ? t.invalidPhone
          : error.message === 'blankPhone'
            ? t.emptyPhone
            : String(error.message)
    return (
      <p className="mt-1 text-xs text-destructive" role="alert">
        {message}
      </p>
    )
  }

  const section = (number: string, title: string, help: string, children: React.ReactNode) => (
    <section className="rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-start gap-3 border-b border-border px-5 py-4 sm:px-6">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-secondary text-xs font-bold text-primary">
          {number}
        </span>
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{help}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  )

  const clearForm = () => {
    if (isDirty && !confirm(t.clearConfirm)) return
    reset(
      {
        event_date: '',
        event_time: '',
        village_name: '',
        person_incharge: '',
        phone_input: '',
        event_information: '',
        additional_details: '',
      },
      { keepErrors: false, keepTouched: false, keepDirty: false },
    )
  }

  return (
    <>
      <PageHeading
        eyebrow={edit ? t.manage : t.create}
        title={edit ? t.update : t.create}
        description={
          language === 'hi'
            ? 'सभी आवश्यक जानकारी दर्ज करें। भाषा बदलने पर भरा हुआ डेटा सुरक्षित रहता है।'
            : 'Complete the event record. Switching languages preserves your entries.'
        }
        action={
          <Link className={buttonSecondary} href="/manage-events">
            <ArrowLeft className="size-4" />
            {t.back}
          </Link>
        }
      />
      <form onSubmit={handleSubmit(onSubmit)} className="mx-auto flex max-w-4xl flex-col gap-4">
        {section(
          '01',
          t.eventDate,
          t.dateRequired,
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold">
                {language === 'hi' ? 'कार्यक्रम की दिनांक' : 'Event date'} <span className="text-destructive">*</span>
              </span>
              <input type="date" className={inputClass} aria-invalid={!!errors.event_date} {...register('event_date')} />
              {errorText('event_date')}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold">{t.time}</span>
              <input type="time" className={inputClass} {...register('event_time')} />
            </label>
          </div>,
        )}
        {section(
          '02',
          t.villageNameLabel,
          t.villageHelp,
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">
              गांव का नाम <span className="text-destructive">*</span>
            </span>
            <input
              className={inputClass}
              placeholder={language === 'hi' ? 'उदाहरण: सांपला / Sampla' : 'e.g. सांपला or Sampla'}
              aria-invalid={!!errors.village_name}
              {...register('village_name')}
            />
            {errorText('village_name')}
          </label>,
        )}
        {section(
          '03',
          t.person,
          t.personHelp,
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">
              {t.person} <span className="text-destructive">*</span>
            </span>
            <input
              className={inputClass}
              placeholder={language === 'hi' ? 'जैसे: राजेश कुमार' : 'e.g. Rajesh Kumar'}
              {...register('person_incharge')}
            />
            {errorText('person_incharge')}
          </label>,
        )}
        {section(
          '04',
          t.phones,
          t.phonesHelp,
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">
              {t.phones} <span className="text-destructive">*</span>
            </span>
            <input className={inputClass} placeholder="9876543210, 9876501234, 9812345678" {...register('phone_input')} />
            {errorText('phone_input')}
          </label>,
        )}
        {section(
          '05',
          t.info,
          t.infoHelp,
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">
              {t.info} <span className="text-destructive">*</span>
            </span>
            <textarea
              rows={5}
              className={`${inputClass} min-h-32 resize-y`}
              placeholder={t.infoPlaceholder}
              {...register('event_information')}
            />
            {errorText('event_information')}
          </label>,
        )}
        {section(
          '06',
          t.details,
          t.detailsHelp,
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold">{t.details}</span>
            <textarea
              rows={4}
              className={`${inputClass} min-h-28 resize-y`}
              placeholder={t.additionalPlaceholder}
              {...register('additional_details')}
            />
          </label>,
        )}
        <div className="sticky bottom-3 z-10 flex flex-col-reverse gap-2 rounded-xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <button type="button" className={buttonSecondary} onClick={clearForm}>
            {t.clear}
          </button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Link className={`${buttonSecondary} w-full sm:w-auto`} href="/manage-events">
              {t.cancel}
            </Link>
            <button className={`${buttonPrimary} w-full sm:w-auto`} type="submit" disabled={saving}>
              {saving ? <Spinner /> : edit ? <Check className="size-4" /> : <Plus className="size-4" />}
              {saving ? t.loading : edit ? t.update : t.add}
            </button>
          </div>
        </div>
      </form>
      <Toast toast={toast} close={() => setToast(null)} />
    </>
  )
}
