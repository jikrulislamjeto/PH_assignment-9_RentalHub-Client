import Link from "next/link"
import { ArrowUpRight, CalendarDays, Package } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  formatBookingDate,
  formatCurrency,
  getBookingEquipmentHref,
  getRentalUnitLabel,
} from "@/lib/booking"
import { cn } from "@/lib/utils"
import type { BookingTableProps, EquipmentBooking } from "@/types"
import { BookingStatusBadge } from "./booking-status-badge"

// Kept for backwards compatibility with existing imports.
export type { BookingTableProps } from "@/types"

const HEAD_CELL = "whitespace-normal text-xs leading-tight"

function bookingKey(booking: EquipmentBooking): string {
  return (
    booking.id ||
    booking._id ||
    `${booking.equipmentId}-${booking.startDate}`
  )
}

/**
 * Customer booking history table. Uses a fixed layout so all seven required
 * columns stay readable on desktop and scroll horizontally on small screens.
 */
export function BookingTable({ bookings }: BookingTableProps) {
  return (
    <Table className="min-w-[1000px] table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className={cn(HEAD_CELL, "w-[27%]")}>
            Equipment Name
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[10%]")}>
            Rental Start Date
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[10%]")}>
            Rental End Date
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[10%]")}>
            Booking Date
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[10%]")}>
            Total Amount
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[12%]")}>
            Payment Status
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[12%]")}>
            Booking Status
          </TableHead>
          <TableHead className={cn(HEAD_CELL, "w-[9%] text-right")}>
            Actions
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {bookings.map((booking) => {
          const unitLabel = getRentalUnitLabel(booking.rentalType)

          return (
            <TableRow key={bookingKey(booking)}>
              <TableCell className="p-3">
                <div className="flex items-center gap-3">
                  <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
                    {booking.equipmentImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={booking.equipmentImage}
                        alt={booking.equipmentName}
                        loading="lazy"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-muted-foreground">
                        <Package className="size-5" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      title={booking.equipmentName}
                    >
                      {booking.equipmentName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {booking.equipmentCategory || "Equipment"}
                      {booking.quantity
                        ? ` · ${booking.quantity} unit(s)`
                        : ""}
                    </p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      title={booking.companyName}
                    >
                      {booking.companyName}
                    </p>
                  </div>
                </div>
              </TableCell>

              <TableCell className="p-3 text-xs whitespace-nowrap">
                <span className="flex items-center gap-1.5">
                  <CalendarDays
                    className="size-3.5 shrink-0 text-primary/70"
                    aria-hidden="true"
                  />
                  {formatBookingDate(booking.startDate)}
                </span>
              </TableCell>

              <TableCell className="p-3 text-xs whitespace-nowrap">
                <span className="flex items-center gap-1.5">
                  <CalendarDays
                    className="size-3.5 shrink-0 text-primary/70"
                    aria-hidden="true"
                  />
                  {formatBookingDate(booking.endDate)}
                </span>
                <p className="mt-0.5 pl-5 text-[11px] text-muted-foreground">
                  {booking.rentalUnits || 0} {unitLabel}
                  {booking.rentalUnits === 1 ? "" : "s"} total
                </p>
              </TableCell>

              <TableCell className="p-3 text-xs whitespace-nowrap text-muted-foreground">
                {formatBookingDate(booking.createdAt)}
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

              <TableCell className="p-3 text-right">
                <Link
                  href={getBookingEquipmentHref(booking)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "gap-1"
                  )}
                >
                  View
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
