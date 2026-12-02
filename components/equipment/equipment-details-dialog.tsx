"use client"

import { MapPin, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { getFirstImageUrl, getStatusLabel } from "@/lib/equipment"
import type { EquipmentDetailsDialogProps } from "@/types"
import { EquipmentStatusBadge } from "./equipment-status-badge"

// Kept for backwards compatibility with existing imports.
export type { EquipmentDetailsDialogProps } from "@/types"

/** Read-only details view for a single equipment listing. */
export function EquipmentDetailsDialog({
  equipment,
  onClose,
}: EquipmentDetailsDialogProps) {
  return (
    <Modal
      open={equipment !== null}
      onClose={onClose}
      labelledBy="equipment-details-title"
      className="max-h-[90vh] max-w-xl overflow-y-auto"
    >
      {equipment && (
        <>
          <div className="flex items-start justify-between border-b pb-4">
            <div>
              <Badge variant="secondary" className="mb-1 text-xs">
                {equipment.category}
              </Badge>
              <h3 id="equipment-details-title" className="text-lg font-bold">
                {equipment.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {equipment.brand}
                {equipment.model ? ` • ${equipment.model}` : ""}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
              <span className="sr-only">Close</span>
            </Button>
          </div>

          <div className="space-y-4 py-4 text-sm">
            {getFirstImageUrl(equipment.imageUrls) && (
              <div className="aspect-video max-h-52 w-full overflow-hidden rounded-xl border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getFirstImageUrl(equipment.imageUrls)}
                  alt={equipment.name}
                  className="size-full object-cover"
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 rounded-xl bg-muted/40 p-3 text-center">
              <div>
                <span className="text-[11px] text-muted-foreground">
                  Rental Rate
                </span>
                <p className="font-bold text-foreground">
                  ৳{equipment.price} / {equipment.rentalType}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground">
                  Available Quantity
                </span>
                <p className="font-bold text-foreground">
                  {equipment.quantity} units
                </p>
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground">
                  Condition
                </span>
                <p className="font-bold text-foreground">
                  {equipment.condition || "Good"}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Description
              </h4>
              <p className="mt-1 leading-relaxed text-foreground/90">
                {equipment.description || "No description provided."}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Location
              </h4>
              <div className="mt-1 flex items-center gap-1.5 text-foreground">
                <MapPin className="size-4 text-primary" />
                <span>{equipment.location}</span>
              </div>
            </div>

            {equipment.terms && (
              <div>
                <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Rental Terms &amp; Conditions
                </h4>
                <p className="mt-1 rounded-lg border bg-muted/30 p-2.5 text-xs text-muted-foreground">
                  {equipment.terms}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-xs text-muted-foreground">
                Listing Status:
              </span>
              <EquipmentStatusBadge
                status={equipment.status}
                label={getStatusLabel(equipment.status, "verification")}
                showIcon={false}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-3">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}
