import Link from "next/link"
import { PackageSearch } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import {
  BROWSE_EQUIPMENTS_PATH,
  EQUIPMENT_DETAILS_PATH,
} from "@/lib/constants/routes"
import { getEquipmentKey } from "@/lib/equipment"
import { cn } from "@/lib/utils"
import type { EquipmentBrowseGridProps } from "@/types"
import { EquipmentCard } from "./equipment-card"

// Kept for backwards compatibility with existing imports.
export type { EquipmentBrowseGridProps } from "@/types"

/**
 * Responsive 3-column equipment grid. Each card links to the private details
 * page, which sends signed-out visitors through sign-in first.
 */
export function EquipmentBrowseGrid({
  items,
  basePath = BROWSE_EQUIPMENTS_PATH,
}: EquipmentBrowseGridProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No equipment found"
        description="No listings match your search and filters. Try a different keyword or clear the filters."
      >
        <Link
          href={basePath}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Clear Filters
        </Link>
      </EmptyState>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <EquipmentCard
          key={getEquipmentKey(item)}
          item={item}
          href={EQUIPMENT_DETAILS_PATH(getEquipmentKey(item))}
        />
      ))}
    </div>
  )
}
