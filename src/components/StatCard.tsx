interface StatCardProps {
  value: string
  label: string
  accent?: boolean
}

export function StatCard({ value, label, accent }: StatCardProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border/40 bg-surface/40 p-5 text-center backdrop-blur-sm transition-[border-color,background-color] duration-300 hover:border-accent/20 hover:bg-surface/70 sm:p-8">
      <p
        className={
          accent
            ? 'font-display text-2xl font-bold tracking-tight text-accent sm:text-4xl'
            : 'stat-value'
        }
      >
        {value}
      </p>
      <p className="mt-2 text-xs font-medium text-muted sm:text-sm">{label}</p>
    </div>
  )
}
