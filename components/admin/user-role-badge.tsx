import { HardHat, ShieldCheck, UserRound } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Badge, type BadgeProps } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { UserRoleBadgeProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { UserRoleBadgeProps } from "@/types"

type RoleStyle = {
  variant: NonNullable<BadgeProps["variant"]>
  icon: LucideIcon
}

const ROLE_STYLES: Record<string, RoleStyle> = {
  Customer: { variant: "secondary", icon: UserRound },
  Owner: { variant: "info", icon: HardHat },
  Admin: { variant: "default", icon: ShieldCheck },
}

/** Small colored badge for a user's role. */
export function UserRoleBadge({ role = "Customer", className }: UserRoleBadgeProps) {
  const style = ROLE_STYLES[role] ?? ROLE_STYLES.Customer
  const Icon = style.icon

  return (
    <Badge variant={style.variant} className={cn("gap-1", className)}>
      <Icon className="size-3" aria-hidden="true" />
      {role}
    </Badge>
  )
}

export default UserRoleBadge
