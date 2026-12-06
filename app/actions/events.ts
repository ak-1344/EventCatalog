'use server'

import { revalidatePath } from 'next/cache'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { AppError, toUserErrorMessage } from '@/lib/events/errors'
import {
  createEvent,
  deleteEvent,
  filterEvents,
  getCatalogueEvents,
  getDashboardStats,
  getDistinctVillages,
  getEventById,
  getRecentEvents,
  getVillageStatistics,
  updateEvent,
} from '@/lib/events/service'
import type { EventInput, EventListQuery, PdfRequest } from '@/lib/events/types'

function revalidateEventViews() {
  revalidatePath('/')
  revalidatePath('/manage-events')
  revalidatePath('/catalogue')
  revalidatePath('/events/new')
}

export async function createEventAction(input: EventInput) {
  try {
    const supabase = await createServerSupabaseClient()
    const event = await createEvent(supabase, input)
    revalidateEventViews()
    return { ok: true as const, event }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'The event could not be created.') }
  }
}

export async function updateEventAction(id: string, input: EventInput) {
  try {
    const supabase = await createServerSupabaseClient()
    const event = await updateEvent(supabase, id, input)
    revalidateEventViews()
    revalidatePath(`/events/${id}/edit`)
    return { ok: true as const, event }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'The event could not be updated.') }
  }
}

export async function deleteEventAction(id: string) {
  try {
    const supabase = await createServerSupabaseClient()
    await deleteEvent(supabase, id)
    revalidateEventViews()
    return { ok: true as const }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'The event could not be deleted.') }
  }
}

export async function listEventsAction(query: EventListQuery) {
  try {
    const supabase = await createServerSupabaseClient()
    const result = await filterEvents(supabase, query)
    return { ok: true as const, result }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'Events could not be loaded.') }
  }
}

export async function loadDashboardAction() {
  try {
    const supabase = await createServerSupabaseClient()
    const [stats, villages, recent] = await Promise.all([
      getDashboardStats(supabase),
      getVillageStatistics(supabase),
      getRecentEvents(supabase, 4),
    ])
    return { ok: true as const, stats, villages, recent }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'Dashboard data could not be loaded.') }
  }
}

export async function loadVillagesAction() {
  try {
    const supabase = await createServerSupabaseClient()
    const villages = await getDistinctVillages(supabase)
    return { ok: true as const, villages }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'Villages could not be loaded.') }
  }
}

export async function loadEventAction(id: string) {
  try {
    const supabase = await createServerSupabaseClient()
    const event = await getEventById(supabase, id)
    if (!event) throw new AppError('Event not found.', 'NOT_FOUND')
    return { ok: true as const, event }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'The event could not be loaded.') }
  }
}

export async function loadCatalogueEventsAction(request: PdfRequest) {
  try {
    const supabase = await createServerSupabaseClient()
    const events = await getCatalogueEvents(supabase, request)
    return { ok: true as const, events }
  } catch (error) {
    return { ok: false as const, error: toUserErrorMessage(error, 'Catalogue events could not be loaded.') }
  }
}
