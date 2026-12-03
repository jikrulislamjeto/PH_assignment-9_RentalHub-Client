"use client"

import * as React from "react"
import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  Filter,
  PackageSearch,
  PlayCircle,
  Search,
  Wallet,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { Input } from "@/components/ui/input"
import { StatCard } from "@/components/ui/stat-card"
import { BOOKING_FILTER_ALL, BOOKING_STATUSES } from "@/lib/constants/booking"
import { BROWSE_EQUIPMENTS_PATH } from "@/lib/constants/routes"
import { cn } from "@/lib/utils"
import type { EquipmentBooking, MyBookingsListProps } from "@/types"
import { BookingTable } from "./booking-table"

// Kept for backwards compatibility with existing imports.
export type { MyBookingsListProps } from "@/types"

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"

function normalizeStatus(status?: string): string {
  return (status ?? "").trim().toLowerCase()
}

function matchesSearch(booking: EquipmentBooking, query: string): boolean {
  if (!query) return true

  return [
    booking.equipmentName,
    booking.equipmentCategory,
    booking.companyName,
    booking.ownerName,
  ]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(query))
}

/**
 * Customer "My Bookings" view: summary metrics, search and status filtering
 * over the customer's rental history.
 *
 * Data is passed in by the page, so swapping the demo data for the signed-in
 * customer's bookings later requires no changes here.
 */
export function MyBookingsList({
  initialBookings = [],
}: MyBookingsListProps) {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedStatus, setSelectedStatus] =
    React.useState<string>(BOOKING_FILTER_ALL)

  const search = searchQuery.trim().toLowerCase()

  const filteredBookings = React.useMemo(() => {
    return initialBookings.filter((booking) => {
      if (
        selectedStatus !== BOOKING_FILTER_ALL &&
        normalizeStatus(booking.status) !== normalizeStatus(selectedStatus)
      ) {
        return false
      }

      return matchesSearch(booking, search)
    })
  }, [initialBookings, selectedStatus, search])

  const stats = React.useMemo(() => {
    const activeCount = initialBookings.filter((booking) =>
      ["active", "confirmed"].includes(normalizeStatus(booking.status))
    ).length

    const completedCount = initialBookings.filter(
      (booking) => normalizeStatus(booking.status) === "completed"
    ).length

    const totalSpent = initialBookings
      .filter((booking) => normalizeStatus(booking.paymentStatus) === "paid")
      .reduce((sum, booking) => sum + (Number(booking.totalAmount) || 0), 0)

    return {
      total: initialBookings.length,
      active: activeCount,
      completed: completedCount,
      totalSpent,
    }
  }, [initialBookings])

  const hasFilters =
    searchQuery.trim().length > 0 || selectedStatus !== BOOKING_FILTER_ALL

  const handleResetFilters = () => {
    setSearchQuery("")
    setSelectedStatus(BOOKING_FILTER_ALL)
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
            <Badge
              variant="secondary"
              className="px-2 py-0 text-[11px] font-normal"
            >
              Sample data
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Track every rental you have placed, from request to return.
          </p>
        </div>

        <Link
          href={BROWSE_EQUIPMENTS_PATH}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5"
          )}
        >
          <PackageSearch className="size-3.5" aria-hidden="true" />
          Browse equipment
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={stats.total}
          hint="All time"
          icon={CalendarDays}
        />
        <StatCard
          label="Active & Upcoming"
          value={stats.active}
          hint="Confirmed or in progress"
          icon={PlayCircle}
          tone="info"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          hint="Returned rentals"
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Total Spent"
          value={`৳${stats.totalSpent.toLocaleString()}`}
          hint="Paid bookings"
          icon={Wallet}
        />
      </div>

      {/* ── Search + status filter ── */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search by equipment, company or category..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-9 pl-9 text-xs"
            aria-label="Search bookings"
          />
        </div>

        <div className="flex items-center gap-2 sm:w-56">
          <Filter
            className="size-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <label className="sr-only" htmlFor="booking-status-filter">
            Booking status
          </label>
          <select
            id="booking-status-filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className={selectClass}
          >
            <option value={BOOKING_FILTER_ALL}>All statuses</option>
            {BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {filteredBookings.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={
              hasFilters ? "No bookings match your filters" : "No bookings yet"
            }
            description={
              hasFilters
                ? "Try a different keyword or clear the status filter to see all of your rentals."
                : "Once you book equipment, your rental history will show up here."
            }
          >
            {hasFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" })
                )}
              >
                Clear Filters
              </button>
            ) : (
              <Link
                href={BROWSE_EQUIPMENTS_PATH}
                className={cn(buttonVariants({ size: "sm" }))}
              >
                Browse Equipment
              </Link>
            )}
          </EmptyState>
        ) : (
          <>
            <BookingTable bookings={filteredBookings} />

            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Showing{" "}
                <strong className="text-foreground">
                  {filteredBookings.length}
                </strong>{" "}
                of{" "}
                <strong className="text-foreground">
                  {initialBookings.length}
                </strong>{" "}
                {initialBookings.length === 1 ? "booking" : "bookings"}
              </span>
              <span className="hidden text-[11px] sm:inline">
                Times shown in your local timezone
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MyBookingsList
