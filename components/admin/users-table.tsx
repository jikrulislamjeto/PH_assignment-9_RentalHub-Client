"use client"

import { BadgeCheck, CalendarDays, Mail } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getInitials } from "@/lib/dashboard"
import { cn } from "@/lib/utils"
import type { AdminUsersTableProps } from "@/types"
import { UserRoleBadge } from "./user-role-badge"
import { UserRoleToggle } from "./user-role-toggle"

// Kept for backwards compatibility with existing imports.
export type { AdminUsersTableProps } from "@/types"

const HEAD_CELL = "whitespace-normal text-xs leading-tight"

const JOINED_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

function formatJoinedDate(value?: string): string {
  if (!value) return "—"

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? "—" : JOINED_DATE_FORMATTER.format(date)
}

/**
 * Presentational table of every registered user. Each row exposes a segmented
 * role control; the parent owns the role-change behaviour.
 */
export function AdminUsersTable({
  users,
  updatingUserId,
  currentUserId,
  onRoleChange,
}: AdminUsersTableProps) {
  return (
    <Table className="min-w-180 table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className={cn(HEAD_CELL, "w-[36%]")}>User</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[13%]")}>Role</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[18%]")}>Joined</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[33%]")}>
            Change Role
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {users.map((user) => {
          const isUpdating = updatingUserId === user.id

          return (
            <TableRow key={user.id || user.email} className="group">
              <TableCell className="p-3">
                <div className="flex items-center gap-3">
                  <div className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border bg-muted text-[11px] font-semibold text-muted-foreground">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt={user.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      getInitials(user.name)
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <span className="truncate">{user.name}</span>
                      {user.emailVerified && (
                        <BadgeCheck
                          className="size-3.5 shrink-0 text-emerald-500"
                          role="img"
                          aria-label="Email verified"
                        />
                      )}
                    </p>
                    <p
                      className="flex items-center gap-1 truncate text-xs text-muted-foreground"
                      title={user.email}
                    >
                      <Mail className="size-3 shrink-0" aria-hidden="true" />
                      {user.email || "No email on file"}
                    </p>
                  </div>
                </div>
              </TableCell>

              <TableCell className="p-3">
                <UserRoleBadge role={user.role} />
              </TableCell>

              <TableCell className="p-3 text-xs whitespace-nowrap text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays
                    className="size-3.5 shrink-0 text-primary/70"
                    aria-hidden="true"
                  />
                  {formatJoinedDate(user.createdAt)}
                </span>
              </TableCell>

              <TableCell className="p-3">
                {user.id === currentUserId ? (
                  <span title="You cannot change your own role.">
                    <UserRoleToggle
                      userName={user.name}
                      value={user.role}
                      disabled
                      onChange={() => {}}
                    />
                  </span>
                ) : (
                  <UserRoleToggle
                    userName={user.name}
                    value={user.role}
                    disabled={isUpdating}
                    onChange={(role) => onRoleChange(user, role)}
                  />
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export default AdminUsersTable
