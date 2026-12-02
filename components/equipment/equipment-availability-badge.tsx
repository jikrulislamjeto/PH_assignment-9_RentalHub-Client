import { CheckCircle2, XCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { EquipmentAvailabilityBadgeProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { EquipmentAvailabilityBadgeProps } from "@/types"

/** "Available" / "Unavailable" pill derived from the stock quantity. */
export function EquipmentAvailabilityBadge({
  available,
  className,
}: EquipmentAvailabilityBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 border-transparent font-medium text-white shadow-sm",
        available ? "bg-emerald-600" : "bg-rose-600",
        className
      )}
    >
      {available ? (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      ) : (
        <XCircle className="size-3" aria-hidden="true" />
      )}
      {available ? "Available" : "Unavailable"}
    </Badge>
  )
}
