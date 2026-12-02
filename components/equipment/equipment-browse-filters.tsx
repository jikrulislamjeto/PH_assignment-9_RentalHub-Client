import Link from "next/link"
import { Search } from "lucide-react"

import { FilterSelect } from "@/components/forms/filter-select"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  EQUIPMENT_AVAILABILITY_OPTIONS,
  EQUIPMENT_CATEGORY_OPTIONS,
  EQUIPMENT_SORT_OPTIONS,
  RENTAL_TYPE_OPTIONS,
} from "@/lib/constants/equipment"
import { BROWSE_EQUIPMENTS_PATH } from "@/lib/constants/routes"
import { equipmentFiltersToSearchParams } from "@/lib/equipment-query"
import { cn } from "@/lib/utils"
import type { EquipmentBrowseFiltersProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { EquipmentBrowseFiltersProps } from "@/types"

const ALL_CATEGORIES = { label: "All Categories", value: "" }
const ALL_RENTAL_TYPES = { label: "All Rental Types", value: "" }
const ALL_AVAILABILITY = { label: "All Availability", value: "" }

/**
 * Search + filter bar for the public equipment page.
 *
 * This is a plain GET form, so every search/filter is handled by the server
 * (no client state) and the resulting URL is shareable and reload-safe. The
 * selects auto-submit on change for a responsive feel.
 */
export function EquipmentBrowseFilters({
  filters,
  basePath = BROWSE_EQUIPMENTS_PATH,
}: EquipmentBrowseFiltersProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.category ||
      filters.rentalType ||
      filters.availability ||
      filters.minPrice !== undefined ||
      filters.maxPrice !== undefined ||
      (filters.sort && filters.sort !== "newest")
  )

  return (
    <form
      // Remount on filter changes so uncontrolled inputs and selects pick up
      // the new `defaultValue` after client-side navigation (e.g. Clear).
      key={equipmentFiltersToSearchParams(filters).toString()}
      action={basePath}
      method="get"
      className="rounded-2xl border bg-card p-4 shadow-xs"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            name="search"
            aria-label="Search equipment"
            placeholder="Search by name, category, or location..."
            defaultValue={filters.search ?? ""}
            className="h-10 pl-9"
          />
        </div>

        <Button type="submit" className="h-10 gap-1.5 px-4">
          <Search className="size-4" aria-hidden="true" />
          Search
        </Button>

        {hasActiveFilters && (
          <Link
            href={basePath}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-10 px-3 text-muted-foreground"
            )}
          >
            Clear
          </Link>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <FilterSelect
          label="Category"
          name="category"
          defaultValue={filters.category ?? ""}
          options={[ALL_CATEGORIES, ...EQUIPMENT_CATEGORY_OPTIONS]}
          autoSubmit
        />

        <FilterSelect
          label="Rental Type"
          name="rentalType"
          defaultValue={filters.rentalType ?? ""}
          options={[ALL_RENTAL_TYPES, ...RENTAL_TYPE_OPTIONS]}
          autoSubmit
        />

        <FilterSelect
          label="Availability"
          name="availability"
          defaultValue={filters.availability ?? ""}
          options={[ALL_AVAILABILITY, ...EQUIPMENT_AVAILABILITY_OPTIONS]}
          autoSubmit
        />

        <FilterSelect
          label="Sort By"
          name="sort"
          defaultValue={filters.sort ?? "newest"}
          options={EQUIPMENT_SORT_OPTIONS}
          autoSubmit
        />

        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Min Price
          </span>
          <Input
            type="number"
            name="minPrice"
            min="0"
            inputMode="numeric"
            placeholder="0"
            defaultValue={filters.minPrice ?? ""}
            className="h-9"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Max Price
          </span>
          <Input
            type="number"
            name="maxPrice"
            min="0"
            inputMode="numeric"
            placeholder="Any"
            defaultValue={filters.maxPrice ?? ""}
            className="h-9"
          />
        </label>
      </div>
    </form>
  )
}
