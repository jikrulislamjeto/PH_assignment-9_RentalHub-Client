import { getDatabase } from "@/lib/mongodb"
import { findEquipments } from "@/lib/server/equipment-repository"
import { MyEquipmentsList } from "@/components/equipment/my-equipments-list"
import type { EquipmentItem } from "@/types"

export const dynamic = "force-dynamic"

export default async function MyEquipmentsPage() {
  let dbEquipments: EquipmentItem[] = []

  try {
    const db = await getDatabase()
    const list = await findEquipments(db)

    // Serialize MongoDB BSON ObjectIds to plain strings for the client component.
    dbEquipments = list.map((doc) => ({
      ...doc,
      _id: doc._id ? doc._id.toString() : undefined,
      id: doc._id ? doc._id.toString() : undefined,
    })) as unknown as EquipmentItem[]
  } catch (error) {
    console.warn(
      "Direct MongoDB cluster fetch failed (the client will retry via the API):",
      error
    )
  }

  return (
    <main className="p-2 sm:p-6">
      <MyEquipmentsList initialEquipments={dbEquipments} />
    </main>
  )
}
