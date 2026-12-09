import { RentalHubApiError, requestJson } from "@/lib/api/rentalhub"
import { equipmentFiltersToQuery } from "@/lib/equipment-query"
import { getDatabase } from "@/lib/mongodb"
import type { EquipmentFilters } from "@/types"

import { findEquipmentById } from "./equipment-details"
import { findEquipments } from "./equipment-repository"

/**
 * Loads equipment from the Express API, newest first unless sorted otherwise.
 *
 * When the API is unreachable (for example `rentalhub-server` is not running
 * during local development) it falls back to reading MongoDB directly so the
 * pages still render. The API remains the primary source whenever it is up.
 */
export async function fetchEquipments(
  filters: EquipmentFilters = {}
): Promise<unknown[]> {
  const query = equipmentFiltersToQuery(filters)

  try {
    const result = await requestJson<unknown>(`/equipments${query}`)

    if (!Array.isArray(result)) {
      throw new Error(
        "The RentalHub API returned an unexpected equipments response."
      )
    }

    return result
  } catch (error) {
    console.warn(
      "[equipments] RentalHub API unavailable, reading MongoDB directly instead:",
      error
    )

    const db = await getDatabase()
    return findEquipments(db, filters)
  }
}

/**
 * Loads one equipment record; returns `null` when it does not exist and falls
 * back to MongoDB when the API is unreachable.
 */
export async function fetchEquipmentById(id: string): Promise<unknown | null> {
  try {
    return await requestJson<unknown>(`/equipments/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error instanceof RentalHubApiError && error.status === 404) {
      return null
    }

    console.warn(
      "[equipments] RentalHub API unavailable, reading MongoDB directly instead:",
      error
    )

    const db = await getDatabase()
    return findEquipmentById(db, id)
  }
}
