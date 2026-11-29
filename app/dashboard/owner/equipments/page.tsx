import { getDatabase } from "@/lib/mongodb"
import { MyEquipmentsList, type EquipmentItem } from "@/components/equipment/my-equipments-list"

export const dynamic = "force-dynamic"

export default async function MyEquipmentsPage() {
  let dbEquipments: EquipmentItem[] = []

  try {
    const db = await getDatabase()
    
    // Check MongoDB collections in cluster
    let list = await db.collection("equipments").find({}).sort({ createdAt: -1 }).toArray()
    if (!list || list.length === 0) {
      list = await db.collection("equipment").find({}).sort({ createdAt: -1 }).toArray()
    }
    if (!list || list.length === 0) {
      list = await db.collection("equipements").find({}).sort({ createdAt: -1 }).toArray()
    }

    // Serialize MongoDB BSON ObjectIds to plain strings for React Client Component
    dbEquipments = (list || []).map((doc) => ({
      ...doc,
      _id: doc._id ? doc._id.toString() : undefined,
      id: doc._id ? doc._id.toString() : undefined,
    })) as unknown as EquipmentItem[]
  } catch (error) {
    console.warn("Direct MongoDB cluster fetch note (will fallback to client fetch):", error)
  }

  return (
    <main className="p-2 sm:p-6">
      <MyEquipmentsList initialEquipments={dbEquipments} />
    </main>
  )
}
