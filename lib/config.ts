export class ConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ConfigError'
  }
}

export type PublicSupabaseConfig = {
  url: string
  anonKey: string
}

export function getPublicSupabaseConfig(): PublicSupabaseConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!url || !anonKey || url.includes('YOUR_SUPABASE') || anonKey.includes('YOUR_SUPABASE')) {
    throw new ConfigError(
      'Supabase is not configured. Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY from your Supabase project settings.',
    )
  }

  return { url, anonKey }
}

export function getServiceRoleKey(): string | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key || key.includes('YOUR_SERVER_ONLY')) return null
  return key
}

export function getPdfGenerationSecret(): string | null {
  const secret = process.env.PDF_GENERATION_SECRET?.trim()
  if (!secret || secret.includes('YOUR_RANDOM_SECRET')) return null
  return secret
}

export function isSupabaseConfigured(): boolean {
  try {
    getPublicSupabaseConfig()
    return true
  } catch {
    return false
  }
}
