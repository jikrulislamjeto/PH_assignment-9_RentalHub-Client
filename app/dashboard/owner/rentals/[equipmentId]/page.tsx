import type { Metadata } from "next"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { OwnerBookingsManager } from "@/components/booking/owner-bookings-manager"
import { auth } from "@/lib/auth"
import {
  OWNER_RENTAL_BOOKINGS_PATH,
  SIGN_IN_PATH,
  withRedirect,
} from "@/lib/constants/routes"
import { getDashboardHref, resolveDashboardRole } from "@/lib/dashboard"
import { getEquipmentKey, normalizeEquipment } from "@/lib/equipment"
import { getBookings } from "@/lib/server/booking-repository"
import { fetchEquipments } from "@/lib/server/equipment-api"
import type { EquipmentBooking, EquipmentItem } from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Equipment Bookings — RentalHub",
  description: "Review and update customer bookings for one equipment listing.",
}

type PageProps = {
  params: Promise<{ equipmentId: string }>
}

export default async function OwnerEquipmentBookingsPage({ params }: PageProps) {
  const { equipmentId } = await params
  const bookingsPath = OWNER_RENTAL_BOOKINGS_PATH(equipmentId)

  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(withRedirect(SIGN_IN_PATH, bookingsPath))
  }

  if (resolveDashboardRole(session.user.role) !== "Owner") {
    redirect(getDashboardHref(session.user.role))
  }

  const ownerId = session.user.id
  let equipment: EquipmentItem | null = null
  let bookings: EquipmentBooking[] = []

  try {
    // Resolve the equipment through the owner-scoped query. A listing that
    // belongs to a different owner simply is not found.
    const equipmentResult = await fetchEquipments({ ownerId })
    equipment =
      equipmentResult
        .map(normalizeEquipment)
        .find((item) => getEquipmentKey(item) === equipmentId) ?? null
  } catch (error) {
    console.warn("Could not load the owner equipment:", error)
  }

  if (!equipment) {
    notFound()
  }

  try {
    bookings = await getBookings({ ownerId, equipmentId })
  } catch (error) {
    console.warn("Could not load bookings for this equipment:", error)
  }

  return (
    <main className="p-2 sm:p-6">
      <OwnerBookingsManager
        equipmentName={equipment.name}
        initialBookings={bookings}
      />
    </main>
  )
}
