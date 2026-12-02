import type { EquipmentFilters, EquipmentSort } from "@/types"

const SORT_VALUES: EquipmentSort[] = [
  "newest",
  "oldest",
  "price-asc",
  "price-desc",
  "name-asc",
  "name-desc",
]

function toNumber(value: string | null | undefined): number | undefined {
  if (value === null || value === undefined || value === "") return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

/**
 * Reads a query param by any of the given names. Key casing is ignored
 * (`rentaltype` works) and extra names act as tolerated aliases
 * (`conditon` -> `condition`, `q` -> `search`).
 */
function readParam(params: URLSearchParams, ...names: string[]): string | null {
  for (const name of names) {
    const value = params.get(name)
    if (value !== null) return value
  }

  const wanted = new Set(names.map((name) => name.toLowerCase()))
  for (const [key, value] of params) {
    if (wanted.has(key.toLowerCase())) return value
  }

  return null
}

/**
 * Parses `searchParams` into the shared `EquipmentFilters` shape.
 * Unknown / empty values are ignored, so this is safe for public URLs.
 */
export function parseEquipmentFilters(params: URLSearchParams): EquipmentFilters {
  const filters: EquipmentFilters = {}

  const search = readParam(params, "search", "q")?.trim()
  if (search) filters.search = search

  const category = readParam(params, "category")?.trim()
  if (category) filters.category = category

  const status = readParam(params, "status")?.trim()
  if (status) filters.status = status

  const rentalType = readParam(params, "rentalType", "rental_type")?.trim()
  if (rentalType) filters.rentalType = rentalType

  const condition = readParam(params, "condition", "conditon")?.trim()
  if (condition) filters.condition = condition

  const location = readParam(params, "location")?.trim()
  if (location) filters.location = location

  const ownerId = readParam(params, "ownerId", "owner")?.trim()
  if (ownerId) filters.ownerId = ownerId

  const minPrice = toNumber(readParam(params, "minPrice", "min_price"))
  if (minPrice !== undefined) filters.minPrice = minPrice

  const maxPrice = toNumber(readParam(params, "maxPrice", "max_price"))
  if (maxPrice !== undefined) filters.maxPrice = maxPrice

  const availability = readParam(params, "availability")?.trim().toLowerCase()
  if (availability === "available" || availability === "unavailable") {
    filters.availability = availability
  }

  const sort = readParam(params, "sort")?.trim().toLowerCase()
  if (sort && SORT_VALUES.includes(sort as EquipmentSort)) {
    filters.sort = sort as EquipmentSort
  }

  return filters
}

/** Serializes filters into `URLSearchParams`, skipping empty values. */
export function equipmentFiltersToSearchParams(
  filters: EquipmentFilters = {}
): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.search) params.set("search", filters.search)
  if (filters.category) params.set("category", filters.category)
  if (filters.status) params.set("status", filters.status)
  if (filters.rentalType) params.set("rentalType", filters.rentalType)
  if (filters.condition) params.set("condition", filters.condition)
  if (filters.location) params.set("location", filters.location)
  if (filters.ownerId) params.set("ownerId", filters.ownerId)
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice))
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice))
  if (filters.availability) params.set("availability", filters.availability)
  if (filters.sort) params.set("sort", filters.sort)

  return params
}

/** Returns a leading-`?` query string for the equipment endpoints. */
export function equipmentFiltersToQuery(filters: EquipmentFilters = {}): string {
  const query = equipmentFiltersToSearchParams(filters).toString()
  return query ? `?${query}` : ""
}
