'use client'
import { useParams } from 'next/navigation'
import { EventCatalogShell, EventFormPage } from '@/components/event-catalog'
export default function EditEventPage() { const { id } = useParams<{ id: string }>(); return <EventCatalogShell><EventFormPage edit id={id}/></EventCatalogShell> }
