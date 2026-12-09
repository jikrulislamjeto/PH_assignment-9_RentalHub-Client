"use client"

import { CalendarDays, Loader2, Mail, Phone } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { BOOKING_STATUSES } from "@/lib/constants/booking"
import {
  formatBookingDate,
  formatCurrency,
  getRentalUnitLabel,
} from "@/lib/booking"
import { cn } from "@/lib/utils"
import type {
  BookingStatus,
  EquipmentBooking,
  OwnerBookingsTableProps,
} from "@/types"
import { BookingStatusBadge } from "./booking-status-badge"

// Kept for backwards compatibility with existing imports.
export type { OwnerBookingsTableProps } from "@/types"

const HEAD_CELL = "whitespace-normal text-xs leading-tight"

const selectClass =
  "h-8 w-full min-w-30 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"

function bookingKey(booking: EquipmentBooking): string {
  return (
    booking.id ||
    booking._id ||
    `${booking.equipmentId}-${booking.userId}-${booking.startDate}`
  )
}

/**
 * Owner-facing table of every customer booking for one equipment listing.
 * Each row exposes a status selector that calls `onStatusChange`.
 */
export function OwnerBookingsTable({
  bookings,
  updatingBookingId,
  onStatusChange,
}: OwnerBookingsTableProps) {
  return (
    <Table className="min-w-[980px] table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className={cn(HEAD_CELL, "w-[22%]")}>Customer</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[14%]")}>Contact</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[18%]")}>
            Rental Period
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[13%]")}>Total</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[11%]")}>Payment</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[10%]")}>Status</TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[12%]")}>
            Update Status
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {bookings.map((booking) => {
          const key = bookingKey(booking)
          const isUpdating = updatingBookingId === key
          const status = String(booking.status || "Pending")
          const unitLabel = getRentalUnitLabel(booking.rentalType)

          return (
            <TableRow key={key}>
              <TableCell className="p-3">
                <p className="truncate text-sm font-semibold text-foreground">
                  {booking.userName || "Customer"}
                </p>
                <p
                  className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground"
                  title={booking.userEmail}
                >
                  <Mail className="size-3 shrink-0" aria-hidden="true" />
                  {booking.userEmail}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Booked {formatBookingDate(booking.createdAt)}
                </p>
              </TableCell>

              <TableCell className="p-3">
                <p className="flex items-center gap-1 text-xs whitespace-nowrap">
                  <Phone
                    className="size-3 shrink-0 text-primary/70"
                    aria-hidden="true"
                  />
                  {booking.contactNumber || "—"}
                </p>
                <p
                  className="mt-0.5 max-w-40 truncate text-[11px] text-muted-foreground"
                  title={booking.deliveryAddress}
                >
                  {booking.deliveryAddress || "No delivery address"}
                </p>
              </TableCell>

              <TableCell className="p-3 text-xs whitespace-nowrap">
                <span className="flex items-center gap-1.5">
                  <CalendarDays
                    className="size-3.5 shrink-0 text-primary/70"
                    aria-hidden="true"
                  />
                  {formatBookingDate(booking.startDate)}
                </span>
                <p className="mt-0.5 pl-5 text-[11px] text-muted-foreground">
                  to {formatBookingDate(booking.endDate)}
                </p>
                <p className="mt-0.5 pl-5 text-[11px] text-muted-foreground">
                  {booking.quantity} unit(s) · {booking.rentalUnits || 0}{" "}
                  {unitLabel}
                  {booking.rentalUnits === 1 ? "" : "s"}
                </p>
              </TableCell>

              <TableCell className="p-3">
                <p className="text-sm font-semibold">
                  {formatCurrency(booking.totalAmount)}
                </p>
                {booking.pricePerUnit !== undefined && (
                  <p className="text-[11px] text-muted-foreground">
                    {formatCurrency(booking.pricePerUnit)} / {unitLabel}
                  </p>
                )}
              </TableCell>

              <TableCell className="p-3">
                <BookingStatusBadge
                  status={booking.paymentStatus}
                  kind="payment"
                />
              </TableCell>

              <TableCell className="p-3">
                <BookingStatusBadge status={booking.status} />
              </TableCell>

              <TableCell className="p-3">
                <div className="flex items-center gap-1.5">
                  <label className="sr-only" htmlFor={`booking-status-${key}`}>
                    Update booking status
                  </label>
                  <select
                    id={`booking-status-${key}`}
                    value={status}
                    disabled={isUpdating}
                    onChange={(event) =>
                      onStatusChange(
                        booking,
                        event.target.value as BookingStatus
                      )
                    }
                    className={selectClass}
                  >
                    {BOOKING_STATUSES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {isUpdating && (
                    <Loader2
                      className="size-3.5 shrink-0 animate-spin text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

export default OwnerBookingsTable
