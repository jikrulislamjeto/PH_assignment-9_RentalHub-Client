import type { DashboardRole } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { DashboardRole } from "@/types"

export const dashboardHomeByRole: Record<DashboardRole, string> = {
  Customer: "/dashboard/customer",
  Owner: "/dashboard/owner",
  Admin: "/dashboard/admin",
}

/** Normalises whatever the session returns into one of the three known roles. */
export function resolveDashboardRole(role?: string | null): DashboardRole {
  return role === "Owner" || role === "Admin" ? role : "Customer"
}

/** Landing page of the dashboard that belongs to this account. */
export function getDashboardHref(role?: string | null): string {
  return dashboardHomeByRole[resolveDashboardRole(role)]
}

export function getInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return "RH"

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}
