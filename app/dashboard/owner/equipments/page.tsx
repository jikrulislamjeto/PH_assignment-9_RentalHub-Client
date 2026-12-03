import { MyEquipmentsList } from "@/components/equipment/my-equipments-list"
import { fetchEquipments } from "@/lib/server/equipment-api"
import type { EquipmentItem } from "@/types"

export const dynamic = "force-dynamic"

export default async function MyEquipmentsPage() {
  let dbEquipments: EquipmentItem[] = []

  try {
    const list = await fetchEquipments()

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
      <MyEquipmentsList initialEquipments={dbEquipments} />
    </main>
  )
}
