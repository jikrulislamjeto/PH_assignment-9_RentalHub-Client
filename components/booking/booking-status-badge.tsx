import {
  CheckCircle2,
  Clock,
  Info,
  PlayCircle,
  RotateCcw,
  XCircle,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Badge, type BadgeProps } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { BookingStatusBadgeProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { BookingStatusBadgeProps } from "@/types"

type StatusStyle = {
  variant: NonNullable<BadgeProps["variant"]>
  icon: LucideIcon
}

const BOOKING_STYLES: Record<string, StatusStyle> = {
  Pending: { variant: "warning", icon: Clock },
  Confirmed: { variant: "info", icon: CheckCircle2 },
  Active: { variant: "success", icon: PlayCircle },
  Completed: { variant: "secondary", icon: CheckCircle2 },
  Cancelled: { variant: "destructive", icon: XCircle },
  Rejected: { variant: "destructive", icon: XCircle },
}

const PAYMENT_STYLES: Record<string, StatusStyle> = {
  Paid: { variant: "success", icon: CheckCircle2 },
  Unpaid: { variant: "warning", icon: Clock },
  Pending: { variant: "warning", icon: Clock },
  Refunded: { variant: "info", icon: RotateCcw },
  Failed: { variant: "destructive", icon: XCircle },
}

const FALLBACK: StatusStyle = { variant: "outline", icon: Info }

function resolveStyle(status: string | undefined, kind: "booking" | "payment") {
  const styles = kind === "payment" ? PAYMENT_STYLES : BOOKING_STYLES
  const key = Object.keys(styles).find(
    (entry) => entry.toLowerCase() === status?.trim().toLowerCase()
  )

  return key ? styles[key] : FALLBACK
}

/** Status pill for booking lifecycle and payment state. */
export function BookingStatusBadge({
  status,
  kind = "booking",
  className,
}: BookingStatusBadgeProps) {
  const style = resolveStyle(status, kind)
  const Icon = style.icon
  const label = status?.trim() || (kind === "payment" ? "Unpaid" : "Pending")

  return (
    <Badge
      variant={style.variant}
      className={cn("gap-1 font-medium", className)}
    >
      <Icon className="size-3" aria-hidden="true" />
      {label}
    </Badge>
  )
}
