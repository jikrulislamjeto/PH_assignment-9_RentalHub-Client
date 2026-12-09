"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { requestJson, RentalHubApiError } from "@/lib/api/rentalhub"
import { auth } from "@/lib/auth"
import { FREE_BOOKING_LIMIT } from "@/lib/booking"
import { BOOKING_STATUSES } from "@/lib/constants/booking"
import { resolveDashboardRole } from "@/lib/dashboard"
import {
  getBookingCount,
  getBookings,
  setBookingStatus,
} from "@/lib/server/booking-repository"
import type { BookingStatus, EquipmentBooking } from "@/types"

export interface CreateBookingInput {
  equipmentId: string
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
}

export type CreateBookingResult =
  | { success: true; bookingId: string }
  | {
      success: false
      error: string
      code?: "UNAUTHORIZED" | "FORBIDDEN" | "LIMIT_REACHED"
    }

/**
 * Auth-aware relay to `POST /bookings` on the RentalHub Express API.
 *
 * The client app owns the Better Auth session, so it verifies who is booking
 * before forwarding the request. Pricing, availability and the booking
 * snapshot are all calculated by the Express server.
 */
export async function createBooking(
  input: CreateBookingInput
): Promise<CreateBookingResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return {
      success: false,
      error: "Please sign in to book equipment.",
      code: "UNAUTHORIZED",
    }
  }

  if (String(session.user.role).toLowerCase() !== "customer") {
    return {
      success: false,
      error: "Only customers can book equipment.",
      code: "FORBIDDEN",
    }
  }

  try {
    // Customers get a fixed number of free bookings; the next one needs payment.
    const bookingsUsed = await getBookingCount(session.user.id)

    if (bookingsUsed >= FREE_BOOKING_LIMIT) {
      return {
        success: false,
        code: "LIMIT_REACHED",
        error: `You have used all ${FREE_BOOKING_LIMIT} free bookings on your account. Complete a payment to keep booking equipment.`,
      }
    }

    const result = await requestJson<{ bookingId?: string }>("/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...input,
        user: {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
        },
      }),
    })

    if (!result?.bookingId) {
      return {
        success: false,
        error: "The RentalHub API did not return a booking id.",
      }
    }

    revalidatePath("/dashboard/customer/bookings")

    return { success: true, bookingId: result.bookingId }
  } catch (error) {
    console.error("[bookings] failed to create booking:", error)

    // The Express API enforces the same limit server-side.
    if (error instanceof RentalHubApiError && error.status === 402) {
      return { success: false, code: "LIMIT_REACHED", error: error.message }
    }

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not save the booking. Please try again.",
    }
  }
}

export type UpdateBookingStatusResult =
  | { success: true; booking: EquipmentBooking }
  | {
      success: false
      error: string
      code?: "UNAUTHORIZED" | "FORBIDDEN" | "INVALID_STATUS" | "NOT_FOUND"
    }

function bookingKey(booking: EquipmentBooking): string {
  return booking.id || booking._id || ""
}

/**
 * Owner-only status update for a booking.
 *
 * The Express API has no auth layer, so this action verifies the session and
 * that the booking belongs to equipment owned by the signed-in owner before
 * forwarding the PATCH request.
 */
export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): Promise<UpdateBookingStatusResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      error: "Please sign in to manage bookings.",
    }
  }

  if (resolveDashboardRole(session.user.role) !== "Owner") {
    return {
      success: false,
      code: "FORBIDDEN",
      error: "Only equipment owners can update booking statuses.",
    }
  }

  if (!BOOKING_STATUSES.includes(status)) {
    return {
      success: false,
      code: "INVALID_STATUS",
      error: `"${status}" is not a valid booking status.`,
    }
  }

  try {
    // Scope the lookup to this owner's bookings so one owner can never update
    // a booking that belongs to another owner's equipment.
    const ownedBookings = await getBookings({ ownerId: session.user.id })
    const booking = ownedBookings.find(
      (candidate) => bookingKey(candidate) === bookingId
    )

    if (!booking) {
      return {
        success: false,
        code: "NOT_FOUND",
        error: "This booking does not belong to any of your equipment.",
      }
    }

    const updated = await setBookingStatus(bookingId, status)

    revalidatePath("/dashboard/owner/rentals")
    revalidatePath(`/dashboard/owner/rentals/${booking.equipmentId}`)

    return { success: true, booking: updated }
  } catch (error) {
    console.error("[bookings] failed to update booking status:", error)

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not update the booking status. Please try again.",
    }
  }
}
