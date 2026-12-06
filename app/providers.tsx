'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { type Language, words } from '@/lib/i18n'

type AppContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (typeof words)[Language]
}

const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProviders')
  return value
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('hi')

  useEffect(() => {
    const saved = window.localStorage.getItem('event-catalog-language')
    if (saved === 'hi' || saved === 'en') {
      setLanguageState(saved)
      document.documentElement.lang = saved
    }
  }, [])

  const setLanguage = (next: Language) => {
    setLanguageState(next)
    window.localStorage.setItem('event-catalog-language', next)
    document.documentElement.lang = next
  }

  const value = useMemo(() => ({ language, setLanguage, t: words[language] }), [language])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
