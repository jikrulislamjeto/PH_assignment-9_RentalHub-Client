import type { BookingStatus, PaymentStatus } from "@/types"

/** Sentinel used by the "All ..." booking filter options. */
export const BOOKING_FILTER_ALL = "ALL"

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  "Pending",
  "Confirmed",
  "Active",
  "Completed",
  "Cancelled",
  "Rejected",
]

export const PAYMENT_STATUSES: readonly PaymentStatus[] = [
  "Unpaid",
  "Pending",
  "Paid",
  "Refunded",
  "Failed",
]

export const BOOKING_STATUS_OPTIONS = BOOKING_STATUSES.map((status) => ({
  label: status,
  value: status,
}))

export const PAYMENT_STATUS_OPTIONS = PAYMENT_STATUSES.map((status) => ({
  label: status,
  value: status,
}))
