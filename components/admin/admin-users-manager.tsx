"use client"

import * as React from "react"
import {
  FileUser,
  Filter,
  HardHat,
  Search,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react"

import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { NotificationBanner } from "@/components/ui/notification-banner"
import { StatCard } from "@/components/ui/stat-card"
import { Button } from "@/components/ui/button"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { updateUserRole } from "@/lib/actions/user"
import { USER_ROLE_FILTER_ALL, USER_ROLE_OPTIONS } from "@/lib/constants/users"
import { cn } from "@/lib/utils"
import type {
  AdminUser,
  AdminUsersManagerProps,
  NotificationMessage,
  UserRole,
} from "@/types"
import { AdminUsersTable } from "./users-table"

// Kept for backwards compatibility with existing imports.
export type { AdminUsersManagerProps } from "@/types"

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"

function matchesSearch(user: AdminUser, search: string): boolean {
  const needle = search.trim().toLowerCase()

  if (!needle) return true

  return [user.name, user.email].some((value) =>
    value.toLowerCase().includes(needle)
  )
}

/**
 * Admin user directory: search, role filtering, summary stats and a per-row
 * role control.
 *
 * Role changes update the row optimistically, then persist through
 * `updateUserRole`. A failed request rolls the row back and surfaces the API
 * error in the banner.
 */
export function AdminUsersManager({
  initialUsers = [],
  currentUserId,
}: AdminUsersManagerProps) {
  const [users, setUsers] = React.useState<AdminUser[]>(initialUsers)
  const [searchQuery, setSearchQuery] = React.useState("")
  const debouncedSearch = useDebouncedValue(searchQuery, 250)
  const [roleFilter, setRoleFilter] = React.useState<string>(USER_ROLE_FILTER_ALL)

  // Row whose role request is in flight; it is disabled until the call settles.
  const [updatingUserId, setUpdatingUserId] = React.useState<string | null>(null)
  const [notification, setNotification] =
    React.useState<NotificationMessage | null>(null)

  React.useEffect(() => {
    if (!notification) return

    const timer = window.setTimeout(() => setNotification(null), 5000)
    return () => window.clearTimeout(timer)
  }, [notification])

  const stats = React.useMemo(
    () => ({
      total: users.length,
      customers: users.filter((user) => user.role === "Customer").length,
      owners: users.filter((user) => user.role === "Owner").length,
      admins: users.filter((user) => user.role === "Admin").length,
    }),
    [users]
  )

  const filteredUsers = React.useMemo(
    () =>
      users.filter((user) => {
        if (!matchesSearch(user, debouncedSearch)) return false
        if (roleFilter !== USER_ROLE_FILTER_ALL && user.role !== roleFilter) {
          return false
        }
        return true
      }),
    [users, debouncedSearch, roleFilter]
  )

  const handleRoleChange = React.useCallback(
    async (user: AdminUser, role: UserRole) => {
      if (user.role === role || updatingUserId === user.id) return

      const previousRole = user.role

      setUpdatingUserId(user.id)
      setUsers((current) =>
        current.map((entry) =>
          entry.id === user.id ? { ...entry, role } : entry
        )
      )

      let saved = false

      try {
        const result = await updateUserRole(user.id, role)

        if (result.success) {
          saved = true
          setUsers((current) =>
            current.map((entry) =>
              entry.id === user.id ? result.user : entry
            )
          )
          setNotification({
            type: "success",
            message: `${result.user.name} is now ${result.user.role}.`,
            details: "The role change was saved.",
          })
        } else {
          setNotification({
            type: "error",
            message: `Could not change ${user.name}'s role.`,
            details: result.error,
          })
        }
      } catch (error) {
        setNotification({
          type: "error",
          message: `Could not change ${user.name}'s role.`,
          details:
            error instanceof Error ? error.message : "Something went wrong.",
        })
      } finally {
        if (!saved) {
          setUsers((current) =>
            current.map((entry) =>
              entry.id === user.id ? { ...entry, role: previousRole } : entry
            )
          )
        }
        setUpdatingUserId(null)
      }
    },
    [updatingUserId]
  )

  const handleResetFilters = () => {
    setSearchQuery("")
    setRoleFilter(USER_ROLE_FILTER_ALL)
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || roleFilter !== USER_ROLE_FILTER_ALL

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review every registered account and switch a user between the
          Customer, Owner and Admin roles.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Users"
          value={stats.total}
          hint="Registered accounts"
          icon={Users}
        />
        <StatCard
          label="Customers"
          value={stats.customers}
          hint="Can book equipment"
          icon={UserRound}
          tone="info"
        />
        <StatCard
          label="Owners"
          value={stats.owners}
          hint="List equipment"
          icon={HardHat}
          tone="warning"
        />
        <StatCard
          label="Admins"
          value={stats.admins}
          hint="Full platform access"
          icon={ShieldCheck}
          tone="success"
        />
      </div>

      <NotificationBanner
        notification={notification}
        onDismiss={() => setNotification(null)}
      />

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            placeholder="Search by name or email..."
            aria-label="Search users by name or email"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-9 pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter
            className="hidden size-4 text-muted-foreground sm:block"
            aria-hidden="true"
          />
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className={cn(selectClass, "sm:w-37.5")}
          >
            <option value={USER_ROLE_FILTER_ALL}>All Roles</option>
            {USER_ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {filteredUsers.length === 0 ? (
          <EmptyState
            icon={FileUser}
            title={users.length === 0 ? "No users yet" : "No users found"}
            description={
              users.length === 0
                ? "Registered accounts will appear here as soon as customers, owners or admins sign up."
                : "No accounts match your search and role filter. Try resetting the filters."
            }
          >
            {users.length > 0 && hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={handleResetFilters}>
                Reset Filters
              </Button>
            )}
          </EmptyState>
        ) : (
          <>
            <AdminUsersTable
              users={filteredUsers}
              updatingUserId={updatingUserId}
              currentUserId={currentUserId}
              onRoleChange={handleRoleChange}
            />

            <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Showing{" "}
                <strong className="text-foreground">
                  {filteredUsers.length}
                </strong>{" "}
                of <strong className="text-foreground">{users.length}</strong>{" "}
                {users.length === 1 ? "user" : "users"}
              </span>
              <span className="hidden text-[11px] sm:inline">
                Newest accounts first
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default AdminUsersManager
