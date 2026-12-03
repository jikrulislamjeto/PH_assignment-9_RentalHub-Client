import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { MyBookingsList } from "@/components/booking/my-bookings-list"
import { auth } from "@/lib/auth"
import { getDashboardHref, resolveDashboardRole } from "@/lib/dashboard"
import { SIGN_IN_PATH, withRedirect } from "@/lib/constants/routes"
import { getBookings } from "@/lib/server/booking-repository"
import type { EquipmentBooking } from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Bookings — RentalHub",
  description: "View and track all of your equipment rental bookings.",
}

const BOOKINGS_PATH = "/dashboard/customer/bookings"

export default async function CustomerBookingsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(withRedirect(SIGN_IN_PATH, BOOKINGS_PATH))
  }

  // Bookings are customer-only; send other roles to their own dashboard.
  if (resolveDashboardRole(session.user.role) !== "Customer") {
    redirect(getDashboardHref(session.user.role))
  }

  let bookings: EquipmentBooking[] = []

  try {
    bookings = await getBookings({
      userId: session.user.id,
      email: session.user.email,
    })
  } catch (error) {
    console.warn("Could not load customer bookings:", error)
  }

  return <MyBookingsList initialBookings={bookings} />
}
