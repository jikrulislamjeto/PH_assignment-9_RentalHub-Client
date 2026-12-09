"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  PlayCircle,
  RefreshCw,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { NotificationBanner } from "@/components/ui/notification-banner"
import { StatCard } from "@/components/ui/stat-card"
import { updateBookingStatus } from "@/lib/actions/bookings"
import { OWNER_RENTALS_PATH } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type {
  BookingStatus,
  EquipmentBooking,
  NotificationMessage,
  OwnerBookingsManagerProps,
} from "@/types"
import { OwnerBookingsTable } from "./owner-bookings-table"

// Kept for backwards compatibility with existing imports.
export type { OwnerBookingsManagerProps } from "@/types"

function bookingKey(booking: EquipmentBooking): string {
  return (
    booking.id ||
    booking._id ||
    `${booking.equipmentId}-${booking.userId}-${booking.startDate}`
  )
}

function hasStatus(booking: EquipmentBooking, ...statuses: string[]): boolean {
  const current = String(booking.status || "Pending").toLowerCase()
  return statuses.some((status) => status.toLowerCase() === current)
}

/**
 * Owner booking manager for a single equipment listing.
 *
 * Status changes are applied optimistically and rolled back if the server
 * action rejects the update, so the table always reflects saved state.
 */
export function OwnerBookingsManager({
  equipmentName,
  initialBookings = [],
}: OwnerBookingsManagerProps) {
  const [bookings, setBookings] =
    React.useState<EquipmentBooking[]>(initialBookings)
  const [updatingBookingId, setUpdatingBookingId] = React.useState<
    string | null
  >(null)
  const [notification, setNotification] =
    React.useState<NotificationMessage | null>(null)

  const stats = React.useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((booking) => hasStatus(booking, "Pending"))
        .length,
      active: bookings.filter((booking) =>
        hasStatus(booking, "Confirmed", "Active")
      ).length,
      completed: bookings.filter((booking) => hasStatus(booking, "Completed"))
        .length,
    }
  }, [bookings])

  const handleStatusChange = async (
    booking: EquipmentBooking,
    status: BookingStatus
  ) => {
    const id = bookingKey(booking)
    const previousStatus = booking.status

    if (!id || status === previousStatus) return

    setNotification(null)
    setUpdatingBookingId(id)

    // Optimistically show the new status; roll back if the API rejects it.
    setBookings((current) =>
      current.map((entry) =>
        bookingKey(entry) === id ? { ...entry, status } : entry
      )
    )

    try {
      const result = await updateBookingStatus(id, status)

      if (!result.success) {
        setBookings((current) =>
          current.map((entry) =>
            bookingKey(entry) === id
              ? { ...entry, status: previousStatus }
              : entry
          )
        )
        setNotification({ type: "error", message: result.error })
        return
      }

      setBookings((current) =>
        current.map((entry) =>
          bookingKey(entry) === id ? result.booking : entry
        )
      )
      setNotification({
        type: "success",
        message: `Booking marked as ${status}.`,
        details: `${
          booking.userName || booking.userEmail
        }'s booking for ${equipmentName} was updated.`,
      })
    } catch (error) {
      setBookings((current) =>
        current.map((entry) =>
          bookingKey(entry) === id ? { ...entry, status: previousStatus } : entry
        )
      )
      setNotification({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not update the booking status. Please try again.",
      })
    } finally {
      setUpdatingBookingId(null)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <Link
          href={OWNER_RENTALS_PATH}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-2 gap-1.5 text-muted-foreground"
          )}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to my rentals
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Customer Bookings
            </h1>
            <span className="rounded-full border bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {equipmentName}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Review every booking placed for this equipment and update its
            status.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={stats.total}
          hint="For this equipment"
          icon={ClipboardList}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          hint="Awaiting your review"
          icon={RefreshCw}
          tone="warning"
        />
        <StatCard
          label="Confirmed & Active"
          value={stats.active}
          hint="Approved rentals"
          icon={PlayCircle}
          tone="info"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          hint="Finished rentals"
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      <NotificationBanner
        notification={notification}
        onDismiss={() => setNotification(null)}
      />

      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {bookings.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No bookings yet"
            description="When a customer books this equipment, their request will appear here."
          />
        ) : (
          <>
            <OwnerBookingsTable
              bookings={bookings}
              updatingBookingId={updatingBookingId}
              onStatusChange={handleStatusChange}
            />

            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Showing{" "}
                <strong className="text-foreground">{bookings.length}</strong>{" "}
                {bookings.length === 1 ? "booking" : "bookings"}
              </span>
              <span className="hidden text-[11px] sm:inline">
                Status changes are saved immediately
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default OwnerBookingsManager
