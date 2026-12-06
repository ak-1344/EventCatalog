'use client'

import Link from 'next/link'
import { useLinkStatus } from 'next/link'
import type { ComponentType, ReactNode } from 'react'
import { Spinner } from '@/components/ui/spinner'

function PendingIndicator({ active }: { active: boolean }) {
  const { pending } = useLinkStatus()
  if (pending) return <Spinner className="ml-auto size-3.5" />
  if (active) return <span className="ml-auto size-1.5 rounded-full bg-white/80" />
  return null
}

export function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string
  label: string
  icon: ComponentType<{ className?: string }>
  active: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
        active ? 'bg-primary text-primary-foreground shadow-sm' : 'text-secondary-foreground hover:bg-muted'
      }`}
    >
      <Icon className="size-[18px]" />
      {label}
      <PendingIndicator active={active} />
    </Link>
  )
}

function HiddenLinkSpinner() {
  const { pending } = useLinkStatus()
  if (!pending) return null
  return <Spinner className="size-3.5" />
}

export function ActionLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  return (
    <Link href={href} className={className}>
      {children}
      <HiddenLinkSpinner />
    </Link>
  )
}
