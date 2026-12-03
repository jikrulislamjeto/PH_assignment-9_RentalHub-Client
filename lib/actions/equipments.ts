import { requestJson } from "@/lib/api/rentalhub"
import { equipmentFiltersToQuery } from "@/lib/equipment-query"
import type { EquipmentFilters, EquipmentPayload } from "@/types"

export type { EquipmentPayload } from "@/types"

const EQUIPMENTS_PATH = "/equipments"

export const createEquipment = async (data: EquipmentPayload) => {
  return requestJson(`${EQUIPMENTS_PATH}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(data),
  })
}

/** Fetches equipment, optionally filtered by the shared query contract. */
export const getEquipments = async (filters: EquipmentFilters = {}) => {
  const query = equipmentFiltersToQuery(filters)
  return requestJson(`${EQUIPMENTS_PATH}${query}`)
}

export const deleteEquipment = async (id: string) => {
  return requestJson(`${EQUIPMENTS_PATH}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}
