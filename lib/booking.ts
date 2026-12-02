import type { EquipmentItem } from "@/types"

const MS_PER_DAY = 24 * 60 * 60 * 1000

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
