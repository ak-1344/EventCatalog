'use client'
import { Suspense } from 'react'
import { EventCatalogShell, ManageEventsPage } from '@/components/event-catalog'
export default function ManagePage() { return <EventCatalogShell><Suspense fallback={<div className="rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground">Loading records…</div>}><ManageEventsPage/></Suspense></EventCatalogShell> }
