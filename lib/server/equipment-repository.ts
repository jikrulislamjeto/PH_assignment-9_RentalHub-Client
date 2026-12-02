import type { Db, Document, Filter } from "mongodb"

import type { EquipmentFilters, EquipmentSort } from "@/types"

/**
 * Equipment documents may live in any of these collections depending on how
 * they were created (API route vs. inserted by hand in MongoDB Atlas).
 */
export const EQUIPMENT_COLLECTIONS = [
  "equipments",
  "equipment",
  "equipements",
] as const

export type EquipmentCollectionName = (typeof EQUIPMENT_COLLECTIONS)[number]

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Case-insensitive exact match, so `?condition=fair` matches "Fair". */
function exactInsensitive(value: string): RegExp {
  return new RegExp(`^${escapeRegExp(value.trim())}$`, "i")
}

/** Converts the shared filter shape into a MongoDB query document. */
export function buildEquipmentMongoFilter(
  filters: EquipmentFilters = {}
): Filter<Document> {
  const query: Filter<Document> = {}

  if (filters.search) {
    const pattern = new RegExp(escapeRegExp(filters.search), "i")
    query.$or = [
      { name: pattern },
      { category: pattern },
      { brand: pattern },
      { model: pattern },
      { location: pattern },
      { description: pattern },
    ]
  }

  if (filters.category) query.category = exactInsensitive(filters.category)
  if (filters.status) query.status = exactInsensitive(filters.status)
  if (filters.rentalType) query.rentalType = exactInsensitive(filters.rentalType)
  if (filters.condition) query.condition = exactInsensitive(filters.condition)

  if (filters.location) {
    query.location = new RegExp(escapeRegExp(filters.location), "i")
  }

  if (filters.ownerId) query["owner.id"] = filters.ownerId

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const price: Record<string, number> = {}
    if (filters.minPrice !== undefined) price.$gte = filters.minPrice
    if (filters.maxPrice !== undefined) price.$lte = filters.maxPrice
    query.price = price
  }

  if (filters.availability === "available") query.quantity = { $gt: 0 }
  if (filters.availability === "unavailable") query.quantity = { $lte: 0 }

  return query
}

/** Maps the public sort name to a MongoDB sort document. */
export function getEquipmentSort(
  sort?: EquipmentSort | string
): Record<string, 1 | -1> {
  switch (sort) {
    case "oldest":
      return { createdAt: 1 }
    case "price-asc":
      return { price: 1 }
    case "price-desc":
      return { price: -1 }
    case "name-asc":
      return { name: 1 }
    case "name-desc":
      return { name: -1 }
    case "newest":
    default:
      return { createdAt: -1 }
  }
}

/** Picks the first equipment collection that actually contains documents. */
export async function resolveEquipmentCollection(db: Db) {
  for (const name of EQUIPMENT_COLLECTIONS) {
    const collection = db.collection(name)
    const existing = await collection.findOne({}, { projection: { _id: 1 } })
    if (existing) return collection
  }

  return db.collection(EQUIPMENT_COLLECTIONS[0])
}

/** Finds equipment documents for the given filters. */
export async function findEquipments(db: Db, filters: EquipmentFilters = {}) {
  const collection = await resolveEquipmentCollection(db)
  const query = buildEquipmentMongoFilter(filters)
  const sort = getEquipmentSort(filters.sort)

  return collection.find(query).sort(sort).toArray()
}
