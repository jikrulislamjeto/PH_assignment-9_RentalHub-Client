import { CheckCircle2, Clock, XCircle } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { EquipmentStatusBadgeProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { EquipmentStatusBadgeProps } from "@/types"

/** Status pill shared by the equipment table and the details dialog. */
export function EquipmentStatusBadge({
  status,
  label,
  showIcon = true,
  className,
}: EquipmentStatusBadgeProps) {
  if (status === "Approved") {
    return (
      <Badge variant="success" className={cn("gap-1 font-medium", className)}>
        {showIcon && <CheckCircle2 className="size-3" />}
        {label ?? "Approved"}
      </Badge>
    )
  }

  if (status === "Pending") {
    return (
      <Badge variant="warning" className={cn("gap-1 font-medium", className)}>
        {showIcon && <Clock className="size-3" />}
        {label ?? "Pending"}
      </Badge>
    )
  }

  if (status === "Rejected") {
    return (
      <Badge variant="destructive" className={cn("gap-1 font-medium", className)}>
        {showIcon && <XCircle className="size-3" />}
        {label ?? "Rejected"}
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className={cn("gap-1 font-medium", className)}>
      {label ?? status ?? "Pending"}
    </Badge>
  )
}
