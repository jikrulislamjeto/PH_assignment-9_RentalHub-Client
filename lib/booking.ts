import { BROWSE_EQUIPMENTS_PATH, EQUIPMENT_DETAILS_PATH } from "@/lib/constants/routes"
import type { EquipmentBooking, EquipmentItem } from "@/types"

const MS_PER_DAY = 24 * 60 * 60 * 1000

/**
 * Bookings a customer can place for free. The next booking attempt sends them
 * to the payment page instead. Kept in sync with `FREE_BOOKING_LIMIT` in
 * `rentalhub-server/index.js`.
 */
export const FREE_BOOKING_LIMIT = 10

const BOOKING_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

/** Human-readable rental unit for a rental type ("day" / "week" / "month"). */
export function getRentalUnitLabel(rentalType?: string): string {
  switch ((rentalType || "Daily").toLowerCase()) {
    case "weekly":
      return "week"
    case "monthly":
      return "month"
    default:
      return "day"
  }
}

/**
 * Number of billable rental units between two dates. Daily rentals count
 * calendar days, weekly rentals count 7-day blocks and monthly rentals count
 * 30-day blocks. Invalid or reversed ranges return 0.
 */
export function countRentalUnits(
  startDate: string,
  endDate: string,
  rentalType?: string
): number {
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return 0
  }

  const days = Math.max(1, Math.ceil((end - start) / MS_PER_DAY))

  switch ((rentalType || "Daily").toLowerCase()) {
    case "weekly":
      return Math.ceil(days / 7)
    case "monthly":
      return Math.ceil(days / 30)
    default:
      return days
  }
}

/** Estimated rental cost for a quantity over a number of rental units. */
export function calculateBookingTotal(
  equipment: Pick<EquipmentItem, "price">,
  quantity: number,
  rentalUnits: number
): number {
  const price = Number(equipment.price) || 0
  return Math.max(0, Math.round(price * Number(quantity || 0) * rentalUnits))
}

/**
 * Company saved with a booking. Falls back to the owner name (and finally the
 * platform name) because older equipment documents have no company field.
 */
export function getEquipmentCompanyName(
  equipment: Pick<EquipmentItem, "companyName" | "owner">
): string {
  return (
    equipment.companyName?.trim() ||
    equipment.owner?.companyName?.trim() ||
    equipment.owner?.name?.trim() ||
    "RentalHub"
  )
}

/** Formats an ISO date for booking tables ("02 Dec 2026"). */
export function formatBookingDate(value?: string): string {
  if (!value) return "—"

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : BOOKING_DATE_FORMATTER.format(date)
}

/** Formats a booking amount using the platform currency symbol. */
export function formatCurrency(value?: number): string {
  return `৳${Number(value || 0).toLocaleString()}`
}

/** Public details route for the booked equipment. */
export function getBookingEquipmentHref(
  booking: Pick<EquipmentBooking, "equipmentId">
): string {
  return booking.equipmentId
    ? EQUIPMENT_DETAILS_PATH(booking.equipmentId)
    : BROWSE_EQUIPMENTS_PATH
}
