import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { AppError } from '@/lib/events/errors'

export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return { supabase, user }
}

export async function requireUser() {
  const { supabase, user } = await getCurrentUser()
  if (!user) {
    throw new AppError('You must be signed in to perform this action.', 'UNAUTHORIZED')
  }
  return { supabase, user }
}

export async function requireUserOrRedirect(nextPath = '/') {
  const { supabase, user } = await getCurrentUser()
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  }
  return { supabase, user }
}
