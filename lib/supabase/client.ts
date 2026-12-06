'use client'

import { createBrowserClient } from '@supabase/ssr'
import { getPublicSupabaseConfig } from '@/lib/config'

export function createBrowserSupabaseClient() {
  const { url, anonKey } = getPublicSupabaseConfig()
  return createBrowserClient(url, anonKey)
}
