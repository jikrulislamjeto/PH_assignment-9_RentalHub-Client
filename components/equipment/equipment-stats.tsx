import { CheckCircle2, Clock, Layers, Package } from "lucide-react"

import { StatCard } from "@/components/ui/stat-card"
import type { EquipmentStatsProps } from "@/types"

// Kept for backwards compatibility with existing imports.
export type { EquipmentStatsProps } from "@/types"

/** The four summary cards above the equipment table. */
export function EquipmentStats({ items }: EquipmentStatsProps) {
  const totalCount = items.length
  const approvedCount = items.filter((item) => item.status === "Approved").length
  const pendingCount = items.filter((item) => item.status === "Pending").length
  const totalUnits = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  )

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCard
        label="Total Listings"
        value={totalCount}
        hint="Machines & Tools"
        icon={Package}
      />
      <StatCard
        label="Approved & Live"
        value={approvedCount}
        hint="Ready for booking"
        icon={CheckCircle2}
        tone="success"
      />
      <StatCard
        label="Pending Review"
        value={pendingCount}
        hint="Awaiting admin review"
        icon={Clock}
        tone="warning"
      />
      <StatCard
        label="Total Inventory"
        value={totalUnits}
        hint="Units in stock"
        icon={Layers}
        tone="info"
      />
    </div>
  )
}
