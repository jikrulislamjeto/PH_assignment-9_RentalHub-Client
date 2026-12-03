import {
  RentalHubApiError,
  requestJson,
} from "@/lib/api/rentalhub"
import { equipmentFiltersToQuery } from "@/lib/equipment-query"
import type { EquipmentFilters } from "@/types"

/** Loads equipment from the Express API, newest first unless sorted otherwise. */
export async function fetchEquipments(
  filters: EquipmentFilters = {}
): Promise<unknown[]> {
  const query = equipmentFiltersToQuery(filters)
  const result = await requestJson<unknown>(`/equipments${query}`)

  if (!Array.isArray(result)) {
    throw new Error("The RentalHub API returned an unexpected equipments response.")
  }

  return result
}

/** Loads one equipment record; returns `null` when the API reports a 404. */
export async function fetchEquipmentById(id: string): Promise<unknown | null> {
  try {
    return await requestJson<unknown>(`/equipments/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error instanceof RentalHubApiError && error.status === 404) {
      return null
    }

    throw error
  }
}
