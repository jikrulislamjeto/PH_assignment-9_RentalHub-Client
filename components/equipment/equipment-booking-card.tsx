"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2, ShieldCheck, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/toast"
import {
  calculateBookingTotal,
  countRentalUnits,
  getRentalUnitLabel,
} from "@/lib/booking"
import {
  BROWSE_EQUIPMENTS_PATH,
  PAYMENT_PATH,
  SIGN_IN_PATH,
  withRedirect,
} from "@/lib/constants/routes"
import { createBooking } from "@/lib/actions/bookings"
import { isEquipmentAvailable } from "@/lib/equipment"
import type { EquipmentBookingCardProps } from "@/types"
import { EquipmentAvailabilityBadge } from "./equipment-availability-badge"

// Kept for backwards compatibility with existing imports.
export type { EquipmentBookingCardProps } from "@/types"

/** Local (not UTC) `yyyy-mm-dd` value for `<input type="date">`. */
function toDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function nextDay(date: Date): Date {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + 1)
  return copy
}

/**
 * Price summary + booking modal for a single equipment listing.
 *
 * The session role is checked before opening the modal, and the `createBooking`
 * server action verifies the session again before calling the RentalHub API.
 */
export function EquipmentBookingCard({
  equipment,
  userRole,
}: EquipmentBookingCardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()

  const available = isEquipmentAvailable(equipment)
  const unitLabel = getRentalUnitLabel(equipment.rentalType)

  const [open, setOpen] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [today] = React.useState(() => toDateInput(new Date()))
  const [startDate, setStartDate] = React.useState(today)
  const [endDate, setEndDate] = React.useState(() =>
    toDateInput(nextDay(new Date()))
  )
  const [quantity, setQuantity] = React.useState("1")
  const [contactNumber, setContactNumber] = React.useState("")
  const [deliveryAddress, setDeliveryAddress] = React.useState("")
  const [notes, setNotes] = React.useState("")

  const requestedQuantity = Number(quantity) || 0
  const rentalUnits = countRentalUnits(
    startDate,
    endDate,
    equipment.rentalType
  )
  const total = calculateBookingTotal(
    equipment,
    requestedQuantity,
    rentalUnits
  )

  const handleBookNow = () => {
    if (!available) {
      toast({
        type: "error",
        message: "Currently unavailable",
        details: "This equipment has no units left in stock.",
      })
      return
    }

    if (String(userRole).toLowerCase() !== "customer") {
      toast({
        type: "error",
        message: "Customers only",
        details:
          "Only customer accounts can book equipment. Please sign in as a customer.",
      })
      return
    }

    setOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (rentalUnits < 1) {
      toast({
        type: "error",
        message: "Invalid rental dates",
        details: "The end date must be on or after the start date.",
      })
      return
    }

    if (requestedQuantity < 1 || requestedQuantity > equipment.quantity) {
      toast({
        type: "error",
        message: "Invalid quantity",
        details: `Choose between 1 and ${equipment.quantity} unit(s).`,
      })
      return
    }

    setIsSubmitting(true)

    try {
      const result = await createBooking({
        equipmentId: equipment.id || equipment._id || "",
        startDate,
        endDate,
        quantity: requestedQuantity,
        contactNumber,
        deliveryAddress,
        notes,
      })

      if (!result.success) {
        if (result.code === "UNAUTHORIZED") {
          toast({
            type: "info",
            message: "Please sign in",
            details: "Your session expired. Sign in again to complete the booking.",
          })
          router.push(withRedirect(SIGN_IN_PATH, pathname))
          return
        }

        if (result.code === "LIMIT_REACHED") {
          setOpen(false)
          toast({
            type: "info",
            message: "Payment required",
            details: result.error,
          })
          router.push(PAYMENT_PATH)
          return
        }

        toast({
          type: "error",
          message:
            result.code === "FORBIDDEN" ? "Customers only" : "Booking failed",
          details: result.error,
        })
        return
      }

      setOpen(false)
      toast({
        type: "success",
        message: "Booking confirmed!",
        details: `${equipment.name} is booked. You can track it from your dashboard.`,
      })
      router.push(BROWSE_EQUIPMENTS_PATH)
      router.refresh()
    } catch {
      toast({
        type: "error",
        message: "Booking failed",
        details: "Could not reach the server. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div className="rounded-2xl border bg-card p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Rental Price
            </p>
            <p className="mt-1 text-3xl font-bold">
              ৳{Number(equipment.price).toLocaleString()}
              <span className="text-sm font-normal text-muted-foreground">
                {" "}
                / {unitLabel}
              </span>
            </p>
          </div>
          <EquipmentAvailabilityBadge available={available} />
        </div>

        <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Available units</dt>
            <dd className="font-medium">{equipment.quantity}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Rental type</dt>
            <dd className="font-medium">{equipment.rentalType}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Location</dt>
            <dd className="max-w-[60%] truncate font-medium" title={equipment.location}>
              {equipment.location}
            </dd>
          </div>
        </dl>

        <Button
          className="mt-5 h-10 w-full"
          onClick={handleBookNow}
          disabled={!available}
        >
          {available ? "Book Now" : "Out of Stock"}
        </Button>

        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          Your booking is saved to your account right away.
        </p>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="booking-title"
        className="max-h-[90vh] max-w-lg overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b pb-4">
          <div>
            <h3 id="booking-title" className="text-lg font-bold">
              Book {equipment.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              ৳{Number(equipment.price).toLocaleString()} / {unitLabel} ·{" "}
              {equipment.quantity} unit(s) available
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setOpen(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Rental Start Date
              </span>
              <Input
                type="date"
                value={startDate}
                min={today}
                onChange={(event) => {
                  setStartDate(event.target.value)
                  if (event.target.value > endDate) {
                    setEndDate(event.target.value)
                  }
                }}
                required
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Rental End Date
              </span>
              <Input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(event) => setEndDate(event.target.value)}
                required
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Required Quantity
              </span>
              <Input
                type="number"
                min={1}
                max={equipment.quantity}
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Contact Number
              </span>
              <Input
                type="tel"
                placeholder="+880 1XXXXXXXXX"
                value={contactNumber}
                onChange={(event) => setContactNumber(event.target.value)}
                required
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">
              Delivery Address
            </span>
            <Textarea
              placeholder="Where should the equipment be delivered?"
              value={deliveryAddress}
              onChange={(event) => setDeliveryAddress(event.target.value)}
              required
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">
              Additional Notes (optional)
            </span>
            <Textarea
              placeholder="Anything the owner should know?"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>

          <div className="space-y-1.5 rounded-xl bg-muted/40 p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Rental duration</span>
              <span className="font-medium">
                {rentalUnits} {unitLabel}
                {rentalUnits === 1 ? "" : "s"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Rate</span>
              <span className="font-medium">
                ৳{Number(equipment.price).toLocaleString()} ×{" "}
                {requestedQuantity || 0} × {rentalUnits}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 border-t pt-1.5 font-semibold">
              <span>Estimated total</span>
              <span>৳{total.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Booking...
                </>
              ) : (
                "Confirm Booking"
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
