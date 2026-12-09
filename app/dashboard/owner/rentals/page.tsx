import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { CalendarDays, ClipboardList, Package, RefreshCw } from "lucide-react"

import { OwnerRentalsTable } from "@/components/booking/owner-rentals-table"
import { EmptyState } from "@/components/ui/empty-state"
import { StatCard } from "@/components/ui/stat-card"
import { auth } from "@/lib/auth"
import { OWNER_RENTALS_PATH, SIGN_IN_PATH, withRedirect } from "@/lib/constants/routes"
import { getDashboardHref, resolveDashboardRole } from "@/lib/dashboard"
import { getEquipmentKey, normalizeEquipment } from "@/lib/equipment"
import { getBookings } from "@/lib/server/booking-repository"
import { fetchEquipments } from "@/lib/server/equipment-api"
import type { EquipmentBooking, EquipmentItem, OwnerRentalSummary } from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Rentals — RentalHub",
  description: "Review customer bookings for your equipment and update their status.",
}

function normalizeStatus(status?: string): string {
  return (status ?? "").trim().toLowerCase()
}

function buildRows(
  equipment: EquipmentItem[],
  bookings: EquipmentBooking[]
): OwnerRentalSummary[] {
  const bookingsByEquipment = new Map<string, EquipmentBooking[]>()

  for (const booking of bookings) {
    const list = bookingsByEquipment.get(booking.equipmentId) ?? []
    list.push(booking)
    bookingsByEquipment.set(booking.equipmentId, list)
  }

  return equipment.map((item) => {
    const itemBookings = bookingsByEquipment.get(getEquipmentKey(item)) ?? []

    return {
      equipment: item,
      totalBookings: itemBookings.length,
      pendingBookings: itemBookings.filter(
        (booking) => normalizeStatus(booking.status) === "pending"
      ).length,
    }
  })
}

export default async function OwnerRentalsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(withRedirect(SIGN_IN_PATH, OWNER_RENTALS_PATH))
  }

  // Booking management is owner-only; send every other role to its own home.
  if (resolveDashboardRole(session.user.role) !== "Owner") {
    redirect(getDashboardHref(session.user.role))
  }

  const ownerId = session.user.id
  let equipment: EquipmentItem[] = []
  let bookings: EquipmentBooking[] = []

  try {
    // Both queries are scoped to the signed-in owner, so this page can never
    // show another owner's equipment or bookings. They load independently so
    // equipment still renders if the bookings API is unavailable.
    const equipmentResult = await fetchEquipments({ ownerId })
    equipment = equipmentResult.map(normalizeEquipment)
  } catch (error) {
    console.warn("Could not load the owner equipment:", error)
  }

  try {
    bookings = await getBookings({ ownerId })
  } catch (error) {
    console.warn("Could not load the owner bookings:", error)
  }

  const rows = buildRows(equipment, bookings)
  const totalBookings = rows.reduce((sum, row) => sum + row.totalBookings, 0)
  const pendingBookings = rows.reduce((sum, row) => sum + row.pendingBookings, 0)

  return (
    <main className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Rentals</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick one of your equipment listings to review its customer bookings
          and update their status.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          label="Equipment Listings"
          value={equipment.length}
          hint="Your bookable equipment"
          icon={Package}
        />
        <StatCard
          label="Total Bookings"
          value={totalBookings}
          hint="Across all your equipment"
          icon={CalendarDays}
          tone="info"
        />
        <StatCard
          label="Pending Review"
          value={pendingBookings}
          hint="Bookings awaiting an update"
          icon={RefreshCw}
          tone="warning"
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No equipment to manage yet"
          description="Add an equipment listing first. Customer bookings will show up here once your equipment is approved and rented."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
          <OwnerRentalsTable rows={rows} />
        </div>
      )}
    </main>
  )
}
