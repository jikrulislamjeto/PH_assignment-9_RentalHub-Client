import Link from "next/link"
import { CalendarDays, MapPin, Package } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EquipmentStatusBadge } from "@/components/equipment/equipment-status-badge"
import { formatCurrency, getRentalUnitLabel } from "@/lib/booking"
import { OWNER_RENTAL_BOOKINGS_PATH } from "@/lib/constants/routes"
import { getEquipmentKey, getFirstImageUrl } from "@/lib/equipment"
import { cn } from "@/lib/utils"
import type { OwnerRentalsTableProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { OwnerRentalsTableProps } from "@/types"

/**
 * Presentational table of the owner's equipment listings with their booking
 * counts. "View bookings" opens the per-equipment booking manager.
 */
export function OwnerRentalsTable({ rows }: OwnerRentalsTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table className="min-w-190">
        <TableHeader>
          <TableRow>
            <TableHead className="w-75">Equipment</TableHead>
            <TableHead>Rental Rate</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-center">Bookings</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map(({ equipment, totalBookings, pendingBookings }) => {
            const key = getEquipmentKey(equipment)
            const imageUrl = getFirstImageUrl(equipment.imageUrls)
            const unitLabel = getRentalUnitLabel(equipment.rentalType)

            return (
              <TableRow key={key} className="group">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                      {imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imageUrl}
                          alt={equipment.name}
                          className="size-full object-cover transition-transform group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <Package className="size-5" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {equipment.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[equipment.brand, equipment.model]
                          .filter(Boolean)
                          .join(" • ") || equipment.category}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="font-medium text-foreground">
                    {formatCurrency(equipment.price)}
                    <span className="text-xs font-normal text-muted-foreground">
                      {" "}
                      / {unitLabel}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin
                      className="size-3.5 shrink-0 text-primary/70"
                      aria-hidden="true"
                    />
                    <span className="max-w-32.5 truncate">
                      {equipment.location || "—"}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <EquipmentStatusBadge status={equipment.status} />
                </TableCell>

                <TableCell className="text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm font-semibold">
                      {totalBookings}
                    </span>
                    {pendingBookings > 0 ? (
                      <Badge variant="warning" className="text-[11px]">
                        {pendingBookings} pending
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">
                        No pending
                      </span>
                    )}
                  </div>
                </TableCell>

                <TableCell className="text-right">
                  <Link
                    href={OWNER_RENTAL_BOOKINGS_PATH(key)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "gap-1.5"
                    )}
                  >
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    View bookings
                  </Link>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export default OwnerRentalsTable
