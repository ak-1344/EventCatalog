import { ClipboardList } from 'lucide-react'

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
      <span className="mb-3 grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground">
        <ClipboardList className="size-5" />
      </span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}
