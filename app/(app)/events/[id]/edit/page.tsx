import Link from 'next/link'
import { EventForm } from '@/components/events/event-form'
import { requireUserOrRedirect } from '@/lib/auth'
import { getEventById } from '@/lib/events/service'
import { buttonSecondary } from '@/lib/ui'

export const dynamic = 'force-dynamic'

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase } = await requireUserOrRedirect(`/events/${id}/edit`)
  const event = await getEventById(supabase, id)

  if (!event) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h1 className="text-lg font-semibold">Event not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">The requested record does not exist or is no longer available.</p>
        <Link className={`${buttonSecondary} mt-4`} href="/manage-events">
          Back to manage events
        </Link>
      </div>
    )
  }

  return <EventForm event={event} />
}
