"use client"

import { Button } from "@/components/ui/button"
import { USER_ROLES } from "@/lib/constants/users"
import { cn } from "@/lib/utils"
import type { UserRoleToggleProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { UserRoleToggleProps } from "@/types"

/**
 * Segmented role control shown on each row of the admin users table.
 *
 * It is a presentational control: the parent decides what a change means. The
 * active role is marked with `aria-pressed`, so screen readers announce the
 * selected option instead of a generic button.
 */
export function UserRoleToggle({
  userName,
  value,
  disabled = false,
  onChange,
}: UserRoleToggleProps) {
  return (
    <div
      role="group"
      aria-label={`Change role for ${userName}`}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-input bg-muted/40 p-0.5",
        disabled && "opacity-60"
      )}
    >
      {USER_ROLES.map((role) => {
        const isActive = role === value

        return (
          <Button
            key={role}
            type="button"
            size="xs"
            variant={isActive ? "default" : "ghost"}
            aria-pressed={isActive}
            disabled={disabled}
            onClick={() => {
              if (!isActive) onChange(role)
            }}
            className={cn(
              "h-6 rounded-md px-2 text-[11px] font-medium",
              !isActive && "text-muted-foreground hover:text-foreground"
            )}
          >
            {role}
          </Button>
        )
      })}
    </div>
  )
}

export default UserRoleToggle
