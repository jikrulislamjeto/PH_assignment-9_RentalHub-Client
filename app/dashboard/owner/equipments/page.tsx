import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { MyEquipmentsList } from "@/components/equipment/my-equipments-list"
import { auth } from "@/lib/auth"
import {
  SIGN_IN_PATH,
  withRedirect,
} from "@/lib/constants/routes"
import { getDashboardHref, resolveDashboardRole } from "@/lib/dashboard"
import { fetchEquipments } from "@/lib/server/equipment-api"
import type { EquipmentItem } from "@/types"

export const dynamic = "force-dynamic"

const OWNER_EQUIPMENTS_PATH = "/dashboard/owner/equipments"

export default async function MyEquipmentsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(withRedirect(SIGN_IN_PATH, OWNER_EQUIPMENTS_PATH))
  }

  // The owner dashboard is owner-only; everyone else goes to their own home.
  if (resolveDashboardRole(session.user.role) !== "Owner") {
    redirect(getDashboardHref(session.user.role))
  }

  const ownerId = session.user.id
  let dbEquipments: EquipmentItem[] = []

  try {
    // Scope the query to the signed-in owner so this page can never list
    // equipment created by another owner.
    const list = await fetchEquipments({ ownerId })

    // Serialize MongoDB BSON ObjectIds to plain strings for the client component.
    dbEquipments = list.map((doc) => {
      const raw = doc as Record<string, unknown>
      const id =
        raw._id != null
          ? String(raw._id)
          : raw.id != null
            ? String(raw.id)
            : undefined

      return {
        ...raw,
        _id: raw._id != null ? String(raw._id) : undefined,
        id,
      }
    }) as unknown as EquipmentItem[]
  } catch (error) {
    console.warn(
      "Could not load equipment from the RentalHub API (the client will retry):",
      error
    )
  }

  return (
    <main className="p-2 sm:p-6">
      <MyEquipmentsList
        initialEquipments={dbEquipments}
        ownerId={ownerId}
      />
    </main>
  )
}
