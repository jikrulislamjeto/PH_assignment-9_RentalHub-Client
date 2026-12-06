"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"

import { requestJson, RentalHubApiError } from "@/lib/api/rentalhub"
import { auth } from "@/lib/auth"
import { FREE_BOOKING_LIMIT } from "@/lib/booking"
import { getBookingCount } from "@/lib/server/booking-repository"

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
