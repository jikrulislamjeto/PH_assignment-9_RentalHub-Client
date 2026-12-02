import type { Metadata } from "next"

import { EquipmentBrowseFilters } from "@/components/equipment/equipment-browse-filters"
import { EquipmentBrowseGrid } from "@/components/equipment/equipment-browse-grid"
import { normalizeEquipment } from "@/lib/equipment"
import { parseEquipmentFilters } from "@/lib/equipment-query"
import { getDatabase } from "@/lib/mongodb"
import { findEquipments } from "@/lib/server/equipment-repository"
import type { EquipmentFilters, EquipmentItem } from "@/types"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Browse Equipment | RentalHub",
  description: "Search and filter approved equipment available for rent.",
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Converts Next's `searchParams` object into a plain `URLSearchParams`. */
function toSearchParams(raw: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") {
      params.set(key, value)
    } else if (Array.isArray(value) && value[0] !== undefined) {
      params.set(key, value[0])
    }
  }

  return params
}

async function loadApprovedEquipments(
  filters: EquipmentFilters
): Promise<EquipmentItem[]> {
  try {
    const db = await getDatabase()
    const documents = await findEquipments(db, filters)
    return documents.map(normalizeEquipment)
  } catch (error) {
    console.warn("Could not load equipment for the browse page:", error)
    return []
  }
}

export default async function BrowseEquipmentsPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  // Public visitors only ever see approved listings.
  const filters: EquipmentFilters = {
    ...parseEquipmentFilters(toSearchParams(await searchParams)),
    status: "Approved",
  }

  const equipments = await loadApprovedEquipments(filters)

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Browse Equipment</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Find verified equipment for construction, photography, events, and
          more — all in one place.
        </p>
      </header>

      <EquipmentBrowseFilters filters={filters} />

      <p className="mt-6 text-sm text-muted-foreground">
        Showing{" "}
        <strong className="text-foreground">{equipments.length}</strong>{" "}
        {equipments.length === 1 ? "listing" : "listings"}
      </p>

      <div className="mt-4">
        <EquipmentBrowseGrid items={equipments} />
      </div>
    </div>
  )
}
