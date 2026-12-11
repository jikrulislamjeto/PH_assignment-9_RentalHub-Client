"use server"

import { headers } from "next/headers"

import { requestJson } from "@/lib/api/rentalhub"
import { serializeUser } from "@/lib/api/user"
import { auth } from "@/lib/auth"
import { resolveDashboardRole } from "@/lib/dashboard"
import type { AdminUser, UserRole } from "@/types"

export type UpdateUserRoleResult =
  | { success: true; user: AdminUser }
  | { success: false; error: string; code?: "UNAUTHORIZED" | "FORBIDDEN" }

/**
 * Relays an admin's role change to `PATCH /users/:id/role`.
 *
 * The Express API has no auth layer, so the Admin check happens here before the
 * request is forwarded. The role travels in its canonical casing
 * ("Customer" / "Owner" / "Admin") because the dashboard route guards compare
 * those exact strings.
 */
export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<UpdateUserRoleResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return {
      success: false,
      error: "Please sign in to change a user's role.",
      code: "UNAUTHORIZED",
    }
  }

  if (resolveDashboardRole(session.user.role) !== "Admin") {
    return {
      success: false,
      error: "Only admins can change user roles.",
      code: "FORBIDDEN",
    }
  }

  // Demoting the last admin (or yourself) locks the dashboard out of its own
  // role management, so self-changes are rejected here as well as in the UI.
  if (userId === session.user.id) {
    return {
      success: false,
      error: "You cannot change your own role.",
      code: "FORBIDDEN",
    }
  }

  try {
    const user = await requestJson<unknown>(
      `/users/${encodeURIComponent(userId)}/role`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role }),
      }
    )

    return { success: true, user: serializeUser(user) }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not update the user role.",
    }
  }
}
