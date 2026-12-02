"use client"

import Link from "next/link"
import { Eye, MapPin, Package, Pencil, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getEquipmentKey, getFirstImageUrl } from "@/lib/equipment"
import type { EquipmentItem, EquipmentTableProps } from "@/types"
import { EquipmentStatusBadge } from "./equipment-status-badge"

// Kept for backwards compatibility with existing imports.
export type { EquipmentTableProps } from "@/types"

const defaultEditHref = (item: EquipmentItem) =>
  `/dashboard/owner/add?edit=${encodeURIComponent(getEquipmentKey(item))}`

/** Presentational equipment table used by the owner dashboard. */
export function EquipmentTable({
  items,
  onView,
  onDelete,
  editHref = defaultEditHref,
}: EquipmentTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table className="min-w-190">
        <TableHeader>
          <TableRow>
            <TableHead className="w-75">Equipment Details</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Rental Rate</TableHead>
            <TableHead className="text-center">Quantity</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const itemKey = getEquipmentKey(item)
            const imageUrl = getFirstImageUrl(item.imageUrls)

            return (
              <TableRow key={itemKey} className="group">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                      {imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imageUrl}
                          alt={item.name}
                          className="size-full object-cover transition-transform group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <Package className="size-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.brand ? `${item.brand}` : ""}
                        {item.model ? ` • ${item.model}` : ""}
                        {item.condition ? ` (${item.condition})` : ""}
                      </p>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <Badge variant="secondary" className="text-[11px] font-normal">
                    {item.category}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="font-medium text-foreground">
                    ৳{Number(item.price).toLocaleString()}
                    <span className="text-xs font-normal text-muted-foreground">
                      {" "}
                      / {item.rentalType?.toLowerCase() || "day"}
                    </span>
                  </div>
                </TableCell>

                <TableCell className="text-center font-semibold">
                  <span className="inline-flex size-7 items-center justify-center rounded-full bg-muted text-xs">
                    {item.quantity}
                  </span>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0 text-primary/70" />
                    <span className="max-w-32.5 truncate">{item.location}</span>
                  </div>
                </TableCell>

                <TableCell>
                  <EquipmentStatusBadge status={item.status} />
                </TableCell>

                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      title="View Details"
                      onClick={() => onView(item)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="size-4" />
                      <span className="sr-only">View Details</span>
                    </Button>

                    <Link href={editHref(item)}>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        title="Update Equipment"
                        className="text-muted-foreground hover:text-primary"
                      >
                        <Pencil className="size-4" />
                        <span className="sr-only">Update</span>
                      </Button>
                    </Link>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      title="Delete Listing"
                      onClick={() => onDelete(item)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                      <span className="sr-only">Delete</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
