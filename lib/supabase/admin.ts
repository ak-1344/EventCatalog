import { createClient } from '@supabase/supabase-js'
import { ConfigError, getPublicSupabaseConfig, getServiceRoleKey } from '@/lib/config'

/**
 * Server-only service-role client. Never import this into client components.
 * Prefer the user-scoped server client for ordinary CRUD.
 */
export function createAdminSupabaseClient() {
  const { url } = getPublicSupabaseConfig()
  const serviceRoleKey = getServiceRoleKey()
  if (!serviceRoleKey) {
    throw new ConfigError(
      'SUPABASE_SERVICE_ROLE_KEY is not configured. Add the server-only service role key to .env.local. Never expose this key to the browser.',
    )
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}
