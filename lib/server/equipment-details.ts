import { ObjectId, type Db, type Document, type Filter } from "mongodb"

import { resolveEquipmentCollection } from "./equipment-repository"

/**
 * Finds a single equipment document by MongoDB `_id` or a plain string `id`.
 * Returns `null` when the id is missing or no document matches.
 */
export async function findEquipmentById(db: Db, id: string) {
  if (!id) return null

  const collection = await resolveEquipmentCollection(db)
  const candidates: Filter<Document>[] = []

  if (ObjectId.isValid(id)) candidates.push({ _id: new ObjectId(id) })
  candidates.push({ id })

  return collection.findOne({ $or: candidates })
}
