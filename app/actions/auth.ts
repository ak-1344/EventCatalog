'use server'

import { redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ConfigError } from '@/lib/config'

export async function signInAction(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const next = String(formData.get('next') ?? '/') || '/'

  if (!email || !password) {
    return { error: 'Email and password are required.' }
  }

  try {
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      return { error: 'Incorrect email or password.' }
    }
  } catch (error) {
    if (error instanceof ConfigError) {
      return { error: error.message }
    }
    return { error: 'Sign in failed. Please try again.' }
  }

  redirect(next.startsWith('/') ? next : '/')
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient()
  await supabase.auth.signOut()
  redirect('/login')
}
