'use client'

import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ClipboardList, FileDown, FilePlus2, LayoutDashboard, List, Menu, X } from 'lucide-react'
import { signOutAction } from '@/app/actions/auth'
import { useApp } from '@/app/providers'
import { NavLink } from '@/components/layout/nav-link'
import { buttonSecondary } from '@/lib/ui'

export function AppShell({
  children,
  email,
}: {
  children: React.ReactNode
  email?: string | null
}) {
  const { t, language, setLanguage } = useApp()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const links = [
    { href: '/', label: t.dashboard, icon: LayoutDashboard },
    { href: '/events/new', label: t.create, icon: FilePlus2 },
    { href: '/manage-events', label: t.manage, icon: List },
    { href: '/catalogue', label: t.catalogue, icon: FileDown },
  ]
  const current = links.find(
    (link) => link.href === pathname || (link.href === '/manage-events' && pathname.startsWith('/events/')),
  )

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-border px-6">
          <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <ClipboardList className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">Event Catalog</p>
            <p className="text-xs text-muted-foreground">कार्यक्रम अभिलेख</p>
          </div>
        </div>
        <div className="px-4 pt-7">
          <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            {t.workspace}
          </p>
          <nav aria-label={language === 'hi' ? 'मुख्य नेविगेशन' : 'Main navigation'} className="flex flex-col gap-1">
            {links.map(({ href, label, icon }) => (
              <NavLink key={href} href={href} label={label} icon={icon} active={current?.href === href} />
            ))}
          </nav>
        </div>
        <div className="mt-auto space-y-3 p-4">
          <div className="rounded-xl border border-border bg-muted/60 p-4">
            <p className="text-xs font-semibold">{t.adminWorkspace}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.demoNotice}</p>
            {email && (
              <p className="mt-2 truncate text-[11px] text-secondary-foreground">
                {t.signedInAs}: {email}
              </p>
            )}
          </div>
          <form action={signOutAction}>
            <button className={`${buttonSecondary} w-full`} type="submit">
              {t.logout}
            </button>
          </form>
        </div>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/35 lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="h-full w-[min(82vw,300px)] bg-card shadow-xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex h-[72px] items-center justify-between border-b border-border px-5">
              <strong>Event Catalog</strong>
              <button onClick={() => setMobileOpen(false)} aria-label={t.close} className="rounded-lg p-2 hover:bg-muted">
                <X className="size-4" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-4">
              {links.map(({ href, label, icon }) => (
                <NavLink
                  key={href}
                  href={href}
                  label={label}
                  icon={icon}
                  active={current?.href === href}
                  onNavigate={() => setMobileOpen(false)}
                />
              ))}
            </nav>
            <form action={signOutAction} className="p-4">
              <button className={`${buttonSecondary} w-full`} type="submit">
                {t.logout}
              </button>
            </form>
          </aside>
        </div>
      )}
      <div className="min-h-screen lg:pl-[252px]">
        <header className="sticky top-0 z-20 flex h-[70px] items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="grid size-10 place-items-center rounded-lg border border-border lg:hidden"
              aria-label={language === 'hi' ? 'मेनू खोलें' : 'Open menu'}
            >
              <Menu className="size-4" />
            </button>
            <div className="hidden size-9 place-items-center rounded-lg bg-secondary text-primary sm:grid">
              {current && <current.icon className="size-[18px]" />}
            </div>
            <div>
              <p className="text-sm font-semibold">{current?.label ?? t.dashboard}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">{t.overview}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label={language === 'hi' ? 'भाषा चुनें' : 'Choose language'}
              className="flex rounded-lg border border-border bg-muted p-1"
            >
              <button
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                  language === 'hi' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                  language === 'en' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">{children}</main>
      </div>
    </div>
  )
}
