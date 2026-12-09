import { requestJson } from "@/lib/api/rentalhub"
import type { EquipmentBooking } from "@/types"

/** Optional filters accepted by `GET /bookings`. */
export interface BookingQuery {
  userId?: string
  email?: string
  status?: string
  equipmentId?: string
  ownerId?: string
}

function readText(value: unknown): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim()
    return trimmed ? trimmed : undefined
  }
  return undefined
}

function readNumber(value: unknown): number | undefined {
  const number = Number(value)
  return Number.isFinite(number) ? number : undefined
}

/** Normalizes a BSON date or date string into an ISO string. */
function readDate(value: unknown): string | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString()
  }

  if (typeof value === "string" && value.trim()) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toISOString()
  }

  return undefined
}

/**
 * Converts a booking document (MongoDB/API) into the plain, JSON-safe shape the
 * client components expect (`ObjectId` → string, `Date` → ISO string,
 * `null` → undefined).
 */
export function serializeBooking(raw: Record<string, unknown>): EquipmentBooking {
  return {
    id: readText(raw.id),
    _id: raw._id != null ? String(raw._id) : undefined,

    equipmentId: readText(raw.equipmentId) ?? "",
    equipmentName: readText(raw.equipmentName) ?? "Equipment",
    equipmentImage: readText(raw.equipmentImage),
    equipmentCategory: readText(raw.equipmentCategory),
    equipmentBrand: readText(raw.equipmentBrand),
    equipmentModel: readText(raw.equipmentModel),

    userId: readText(raw.userId) ?? "",
    userName: readText(raw.userName),
    userEmail: readText(raw.userEmail) ?? "",
    contactNumber: readText(raw.contactNumber),
    deliveryAddress: readText(raw.deliveryAddress),

    ownerId: raw.ownerId != null ? String(raw.ownerId) : undefined,
    ownerName: readText(raw.ownerName),
    ownerEmail: readText(raw.ownerEmail),
    companyName: readText(raw.companyName) ?? "RentalHub",

    rentalType: readText(raw.rentalType),
    pricePerUnit: readNumber(raw.pricePerUnit),
    quantity: readNumber(raw.quantity) ?? 1,
    rentalUnits: readNumber(raw.rentalUnits),
    startDate: readDate(raw.startDate) ?? "",
    endDate: readDate(raw.endDate) ?? "",
    totalAmount: readNumber(raw.totalAmount),
    notes: readText(raw.notes),

    status: readText(raw.status) ?? "Pending",
    paymentStatus: readText(raw.paymentStatus) ?? "Unpaid",
    paymentMethod: readText(raw.paymentMethod),
    transactionId: readText(raw.transactionId),

    createdAt: readDate(raw.createdAt),
    updatedAt: readDate(raw.updatedAt),
  }
}

function buildQuery(query: BookingQuery | string): string {
  if (typeof query === "string") {
    const raw = query.replace(/^\?/, "")
    return raw ? `?${raw}` : ""
  }

  const params = new URLSearchParams()

  if (query.userId) params.set("userId", query.userId)
  if (query.email) params.set("email", query.email)
  if (query.status) params.set("status", query.status)
  if (query.equipmentId) params.set("equipmentId", query.equipmentId)
  if (query.ownerId) params.set("ownerId", query.ownerId)

  const search = params.toString()
  return search ? `?${search}` : ""
}

/**
 * Loads bookings from the RentalHub Express API, newest first.
 *
 * Pass an owner filter to scope the result to one customer (matching either
 * `userId` or, for legacy records, `userEmail`). Omit it to load every
 * booking, e.g. for the admin dashboard.
 */
export async function getBookings(
  query: BookingQuery | string = {}
): Promise<EquipmentBooking[]> {
  const result = await requestJson<unknown>(`/bookings${buildQuery(query)}`)

  if (!Array.isArray(result)) {
    throw new Error("The RentalHub API returned an unexpected bookings response.")
  }

  return result.map((document) =>
    serializeBooking(document as Record<string, unknown>)
  )
}

/**
 * Number of bookings placed by one customer, read from
 * `GET /bookings/count?bookerId=...`.
 */
export async function getBookingCount(bookerId: string): Promise<number> {
  const result = await requestJson<{ count?: number }>(
    `/bookings/count?bookerId=${encodeURIComponent(bookerId)}`
  )

  const count = Number(result?.count)

  return Number.isFinite(count) && count > 0 ? count : 0
}

/**
 * Updates one booking's lifecycle status through
 * `PATCH /bookings/:id/status` and returns the updated booking.
 *
 * Authorization (the booking must belong to one of the owner's equipment) is
 * enforced by the calling server action, not by the Express API.
 */
export async function setBookingStatus(
  bookingId: string,
  status: string
): Promise<EquipmentBooking> {
  const result = await requestJson<{ booking?: Record<string, unknown> }>(
    `/bookings/${encodeURIComponent(bookingId)}/status`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    }
  )

  if (!result?.booking) {
    throw new Error("The RentalHub API did not return the updated booking.")
  }

  return serializeBooking(result.booking)
}
