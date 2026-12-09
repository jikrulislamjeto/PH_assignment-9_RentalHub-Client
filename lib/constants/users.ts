/**
 * Shared user/role constants for the admin dashboard.
 *
 * `USER_ROLES` mirrors the roles Better Auth accepts (see `lib/auth.ts`); the
 * role toggle, the filter and the stats cards all read from it so the option
 * lists never drift apart.
 */

import type { UserRole } from "@/types"

export const USER_ROLES: readonly UserRole[] = ["Customer", "Owner", "Admin"]

/** Sentinel used by the "All roles" filter option. */
export const USER_ROLE_FILTER_ALL = "ALL"

export const USER_ROLE_OPTIONS = USER_ROLES.map((role) => ({
  label: role,
  value: role,
}))
