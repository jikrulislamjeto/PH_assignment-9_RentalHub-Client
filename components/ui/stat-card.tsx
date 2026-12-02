import { cn } from "@/lib/utils"
import type { StatCardProps, StatTone } from "@/types/components"

// Kept for backwards compatibility with existing imports.
export type { StatCardProps, StatTone } from "@/types/components"

const ICON_TONES: Record<StatTone, string> = {
  default: "text-primary",
  success: "text-emerald-500",
  warning: "text-amber-500",
  info: "text-sky-500",
}

const VALUE_TONES: Record<StatTone, string> = {
  default: "",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  info: "",
}

/** Compact metric card used across dashboards. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <div className={cn("rounded-xl border bg-card p-4 shadow-xs", className)}>
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs font-medium">{label}</span>
        <Icon className={cn("size-4", ICON_TONES[tone])} aria-hidden="true" />
      </div>
      <div className={cn("mt-2 text-2xl font-bold", VALUE_TONES[tone])}>
        {value}
      </div>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
