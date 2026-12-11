import { headers } from "next/headers"

import { requestJson } from "@/lib/api/rentalhub"
import { auth } from "@/lib/auth"
import { USER_ROLES } from "@/lib/constants/users"
import type { AdminUser, UserRole } from "@/types"

/** Page size used when asking Better Auth for the user directory. */
const USER_PAGE_LIMIT = 100

function readText(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim()
    return trimmed ? trimmed : undefined
  }
  return undefined
}

/** Normalizes a BSON date or date string into an ISO string. */
function readDate(value: unknown): string | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString()
  }

  if (typeof value === "string" && value.trim()) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toISOString()
  }

  return undefined
}

/** Matches whatever the directory returns to one of the known roles. */
function readRole(value: unknown): UserRole {
  const text = readText(value)

  if (!text) return "Customer"

  return (
    USER_ROLES.find((role) => role.toLowerCase() === text.toLowerCase()) ??
    "Customer"
  )
}

/** Turns a raw user record (BSON ids/dates) into the shape the UI expects. */
export function serializeUser(value: unknown): AdminUser {
  const record = (value ?? {}) as Record<string, unknown>
  const rawId = record.id ?? record._id

  return {
    id: rawId == null ? "" : String(rawId),
    name: readText(record.name) ?? "Unnamed user",
    email: readText(record.email) ?? "",
    image: readText(record.image),
    role: readRole(record.role),
    emailVerified: record.emailVerified === true,
    createdAt: readDate(record.createdAt),
    updatedAt: readDate(record.updatedAt),
  }
}

/** Serializes and sorts the directory newest-first (name as a tie-breaker). */
function normalizeUsers(values: unknown): AdminUser[] {
  if (!Array.isArray(values)) {
    throw new Error("The user directory returned an unexpected response.")
  }

  return values
    .map(serializeUser)
    .sort((left, right) => {
      const leftTime = left.createdAt ? Date.parse(left.createdAt) : 0
      const rightTime = right.createdAt ? Date.parse(right.createdAt) : 0

      return rightTime - leftTime || left.name.localeCompare(right.name)
    })
}

/**
 * Loads the user directory for the admin dashboard.
 *
 * Better Auth's admin plugin (`auth.api.listUsers`) is the preferred source
 * because it shares the session + permission model the app already uses. Its
 * admin roles still need to be configured to match this app's "Admin" role,
 * so while that is being wired up we fall back to the Express `GET /users`
 * directory. Both read the same Mongo `user` collection.
 */
export async function getUsers(): Promise<AdminUser[]> {
  try {
    const result = await auth.api.listUsers({
      query: {
        limit: USER_PAGE_LIMIT,
        sortBy: "name",
        sortDirection: "asc",
      },
      headers: await headers(),
    })

    return normalizeUsers(result?.users)
  } catch (error) {
    console.warn(
      "[users] Better Auth listUsers failed, falling back to the RentalHub API:",
      error
    )

    return normalizeUsers(await requestJson<unknown>("/users"))
  }
}
