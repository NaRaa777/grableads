import { Pill } from './Pill'
import { cn } from '@/lib/utils'

interface BrowserFrameProps {
  children: React.ReactNode
  className?: string
  live?: boolean
}

export function BrowserFrame({ children, className, live }: BrowserFrameProps) {
  return (
    <div
      className={cn(
        'card-premium overflow-hidden shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)]',
        className,
      )}
    >
      <div className="flex items-center gap-3 bg-surface-elevated/50 px-4 py-3 sm:px-5">
        <div className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57] shadow-sm" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E] shadow-sm" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840] shadow-sm" />
        </div>
        <div className="hidden min-w-0 flex-1 sm:block">
          <div className="mx-auto max-w-md rounded-lg bg-bg/50 px-4 py-1.5 text-center text-[11px] text-muted/80">
            app.grabeleads.fr
          </div>
        </div>
        {live && (
          <Pill variant="accent" pulse className="ml-auto min-w-0 truncate text-[10px] sm:text-xs">
            Recherche en direct
          </Pill>
        )}
      </div>
      <div className="bg-surface/30 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  )
}
