import { NextResponse } from "next/server"

import { requestJson } from "@/lib/api/rentalhub"
import { auth } from "@/lib/auth"
import {
  calculateBookingTotal,
  countRentalUnits,
  getEquipmentCompanyName,
} from "@/lib/booking"
import { normalizeEquipment, getFirstImageUrl } from "@/lib/equipment"
import { fetchEquipmentById } from "@/lib/server/equipment-api"
import type { CreateBookingPayload, EquipmentBooking } from "@/types"

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function readText(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

/**
 * Creates a rental booking for the signed-in customer.
 *
 * The request body only carries the booking form fields; identity, equipment
 * and pricing are resolved on the server so they cannot be spoofed.
 */
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: request.headers })

    if (!session) {
      return NextResponse.json(
        { message: "Please sign in to book equipment." },
        { status: 401 }
      )
    }

    if (String(session.user.role).toLowerCase() !== "customer") {
      return NextResponse.json(
        { message: "Only customers can book equipment." },
        { status: 403 }
      )
    }

    const body = (await request.json()) as Partial<CreateBookingPayload>

    const equipmentId = readText(body.equipmentId)
    const startDate = parseDate(body.startDate)
    const endDate = parseDate(body.endDate)
    const contactNumber = readText(body.contactNumber)
    const deliveryAddress = readText(body.deliveryAddress)
    const notes = readText(body.notes)
    const quantity = Number(body.quantity)

    if (!equipmentId) {
      return NextResponse.json(
        { message: "Missing equipment id." },
        { status: 400 }
      )
    }

    if (!startDate || !endDate) {
      return NextResponse.json(
        { message: "Please choose a valid rental start and end date." },
        { status: 400 }
      )
    }

    if (endDate < startDate) {
      return NextResponse.json(
        { message: "The rental end date must be on or after the start date." },
        { status: 400 }
      )
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json(
        { message: "Please request at least one unit." },
        { status: 400 }
      )
    }

    if (!contactNumber || !deliveryAddress) {
      return NextResponse.json(
        { message: "Contact number and delivery address are required." },
        { status: 400 }
      )
    }

    const document = await fetchEquipmentById(equipmentId)

    if (!document) {
      return NextResponse.json(
        { message: "Equipment not found." },
        { status: 404 }
      )
    }

    const equipment = normalizeEquipment(document)

    if (String(equipment.status).toLowerCase() !== "approved") {
      return NextResponse.json(
        { message: "This equipment is not available for booking." },
        { status: 404 }
      )
    }

    if (quantity > equipment.quantity) {
      return NextResponse.json(
        {
          message: `Only ${equipment.quantity} unit(s) of this equipment are available.`,
        },
        { status: 400 }
      )
    }

    const rentalUnits = countRentalUnits(
      startDate.toISOString(),
      endDate.toISOString(),
      equipment.rentalType
    )
    const totalAmount = calculateBookingTotal(
      equipment,
      quantity,
      rentalUnits
    )

    const createdAt = new Date().toISOString()

    const booking: Omit<EquipmentBooking, "id" | "_id"> = {
      equipmentId: equipment.id || equipmentId,
      equipmentName: equipment.name,
      equipmentImage: getFirstImageUrl(equipment.imageUrls) || undefined,
      equipmentCategory: equipment.category,
      equipmentBrand: equipment.brand || undefined,
      equipmentModel: equipment.model || undefined,

      userId: session.user.id,
      userName: session.user.name,
      userEmail: session.user.email,
      contactNumber,
      deliveryAddress,

      ownerId: equipment.owner?.id,
      ownerName: equipment.owner?.name,
      ownerEmail: equipment.owner?.email,
      companyName: getEquipmentCompanyName(equipment),

      rentalType: equipment.rentalType,
      pricePerUnit: equipment.price,
      quantity,
      rentalUnits,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalAmount,
      notes: notes || undefined,

      status: "Pending",
      paymentStatus: "Unpaid",
      createdAt,
      updatedAt: createdAt,
    }

    const result = await requestJson<{
      success?: boolean
      bookingId?: string
      data?: unknown
    }>("/bookings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(booking),
    })

    if (!result?.bookingId) {
      return NextResponse.json(
        { message: "The RentalHub API did not return a booking id." },
        { status: 502 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: "Booking confirmed.",
        bookingId: result.bookingId,
        data: result.data ?? booking,
      },
      { status: 201 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("POST /api/bookings error:", message)

    return NextResponse.json(
      { message: "Failed to create booking", error: message },
      { status: 500 }
    )
  }
}
