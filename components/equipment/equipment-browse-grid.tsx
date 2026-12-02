"use client"

import * as React from "react"
import Link from "next/link"
import { PackageSearch } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { BROWSE_EQUIPMENTS_PATH } from "@/lib/constants/routes"
import { getEquipmentKey } from "@/lib/equipment"
import { cn } from "@/lib/utils"
import type { EquipmentBrowseGridProps, EquipmentItem } from "@/types"
import { EquipmentCard } from "./equipment-card"
import { EquipmentDetailsDialog } from "./equipment-details-dialog"

// Kept for backwards compatibility with existing imports.
export type { EquipmentBrowseGridProps } from "@/types"

/**
 * Responsive 3-column equipment grid with a shared details dialog, so cards
 * can show details without leaving the browse page.
 */
export function EquipmentBrowseGrid({
  items,
  basePath = BROWSE_EQUIPMENTS_PATH,
}: EquipmentBrowseGridProps) {
  const [selected, setSelected] = React.useState<EquipmentItem | null>(null)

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
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <EquipmentCard
            key={getEquipmentKey(item)}
            item={item}
            onView={setSelected}
          />
        ))}
      </div>

      <EquipmentDetailsDialog
        equipment={selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
