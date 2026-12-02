"use client"

import { Filter, Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  FILTER_ALL,
} from "@/lib/constants/equipment"
import { cn } from "@/lib/utils"
import type { EquipmentFilterBarProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { EquipmentFilterBarProps } from "@/types"

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"

/** Search + category + status controls for the equipment list. */
export function EquipmentFilterBar({
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  categories = EQUIPMENT_CATEGORIES,
  statuses = EQUIPMENT_STATUSES,
}: EquipmentFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by equipment name, brand, model, or city..."
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="h-9 pl-9"
        />
      </div>

      <div className="flex items-center gap-2">
        <Filter className="hidden size-4 text-muted-foreground sm:block" />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className={cn(selectClass, "sm:w-47.5")}
        >
          <option value={FILTER_ALL}>All Categories</option>
          {categories.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          className={cn(selectClass, "sm:w-35")}
        >
          <option value={FILTER_ALL}>All Statuses</option>
          {statuses.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
