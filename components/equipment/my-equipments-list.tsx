"use client"

import * as React from "react"
import Link from "next/link"
import { Database, Package, Plus, RefreshCw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { NotificationBanner } from "@/components/ui/notification-banner"
import { deleteEquipment, getEquipments } from "@/lib/actions/equipments"
import { FILTER_ALL } from "@/lib/constants/equipment"
import { getEquipmentKey, normalizeEquipment } from "@/lib/equipment"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type {
  EquipmentFilters,
  EquipmentItem,
  MyEquipmentsListProps,
  NotificationMessage,
} from "@/types"
import { DeleteEquipmentDialog } from "./delete-equipment-dialog"
import { EquipmentDetailsDialog } from "./equipment-details-dialog"
import { EquipmentFilterBar } from "./equipment-filters"
import { EquipmentStats } from "./equipment-stats"
import { EquipmentTable } from "./equipment-table"

// Kept for backwards compatibility with existing imports.
export type { EquipmentItem, MyEquipmentsListProps } from "@/types"

export function MyEquipmentsList({
  initialEquipments = [],
  ownerId,
}: MyEquipmentsListProps) {
  const [equipments, setEquipments] = React.useState<EquipmentItem[]>(() =>
    initialEquipments.map(normalizeEquipment)
  )
  const [isLoading, setIsLoading] = React.useState(
    initialEquipments.length === 0
  )
  const [isDbLoaded, setIsDbLoaded] = React.useState(
    initialEquipments.length > 0
  )

  const [searchQuery, setSearchQuery] = React.useState("")
  const debouncedSearch = useDebouncedValue(searchQuery, 300)
  const [selectedCategory, setSelectedCategory] = React.useState(FILTER_ALL)
  const [selectedStatus, setSelectedStatus] = React.useState(FILTER_ALL)
  const [reloadKey, setReloadKey] = React.useState(0)

  const [selectedItem, setSelectedItem] = React.useState<EquipmentItem | null>(
    null
  )
  const [deleteTarget, setDeleteTarget] = React.useState<EquipmentItem | null>(
    null
  )
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [notification, setNotification] =
    React.useState<NotificationMessage | null>(null)

  const requestIdRef = React.useRef(0)

  const showNotification = React.useCallback((next: NotificationMessage) => {
    setNotification(next)
    window.setTimeout(() => setNotification(null), 4000)
  }, [])

  const loadEquipments = React.useCallback(
    (filters: EquipmentFilters) => {
      const requestId = ++requestIdRef.current

      // Never fall back to "all equipment": the owner dashboard only ever asks
      // the API for listings that belong to the signed-in owner.
      const scopedFilters: EquipmentFilters = ownerId
        ? { ...filters, ownerId }
        : filters

      return getEquipments(scopedFilters)
        .then((data) => {
          if (requestId !== requestIdRef.current) return
          if (!Array.isArray(data)) {
            throw new Error("Unexpected response from the equipment API")
          }

          setEquipments(data.map(normalizeEquipment))
          setIsDbLoaded(true)
        })
        .catch((err) => {
          if (requestId !== requestIdRef.current) return
          console.error("Error fetching equipments:", err)
          showNotification({
            type: "error",
            message:
              "Could not load equipment from the database. Please try again.",
          })
        })
        .finally(() => {
          if (requestId === requestIdRef.current) setIsLoading(false)
        })
    },
    [ownerId, showNotification]
  )

  const search = debouncedSearch.trim()

  // Re-fetch from the API whenever a query filter changes (debounced search,
  // category, status) or the user explicitly asks for a refresh.
  React.useEffect(() => {
    const filters: EquipmentFilters = {}
    if (search) filters.search = search
    if (selectedCategory !== FILTER_ALL) filters.category = selectedCategory
    if (selectedStatus !== FILTER_ALL) filters.status = selectedStatus

    void loadEquipments(filters)
  }, [search, selectedCategory, selectedStatus, reloadKey, loadEquipments])

  const handleRefresh = () => {
    setIsLoading(true)
    setReloadKey((key) => key + 1)
  }

  const handleCategoryChange = (value: string) => {
    setIsLoading(true)
    setSelectedCategory(value)
  }

  const handleStatusChange = (value: string) => {
    setIsLoading(true)
    setSelectedStatus(value)
  }

  const handleResetFilters = () => {
    setIsLoading(true)
    setSearchQuery("")
    setSelectedCategory(FILTER_ALL)
    setSelectedStatus(FILTER_ALL)
    setReloadKey((key) => key + 1)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    const targetId = getEquipmentKey(deleteTarget)
    const targetName = deleteTarget.name
    setIsDeleting(true)

    try {
      await deleteEquipment(targetId)
      setEquipments((prev) =>
        prev.filter((item) => getEquipmentKey(item) !== targetId)
      )
      setDeleteTarget(null)
      showNotification({
        type: "info",
        message: `"${targetName}" has been deleted from your listings.`,
      })
    } catch (err) {
      console.error("Error deleting equipment:", err)
      showNotification({
        type: "error",
        message: `Could not delete "${targetName}". Please try again.`,
      })
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Top Header & Action ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Your Equipment Listings
            </h1>
            {isDbLoaded && (
              <Badge
                variant="success"
                className="gap-1 px-2 py-0 text-[11px] font-normal"
              >
                <Database className="size-3" />
                MongoDB Connected
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your machinery, check verification status, and adjust rental
            rates.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="gap-1.5"
            title="Refresh equipment from database"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>

          <Link href="/dashboard/owner/add">
            <Button size="sm" className="gap-2 shadow-xs">
              <Plus className="size-4" />
              <span>Add Equipment</span>
            </Button>
          </Link>
        </div>
      </div>

      <NotificationBanner
        notification={notification}
        onDismiss={() => setNotification(null)}
      />

      <EquipmentStats items={equipments} />

      <EquipmentFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        category={selectedCategory}
        onCategoryChange={handleCategoryChange}
        status={selectedStatus}
        onStatusChange={handleStatusChange}
      />

      <div className="overflow-hidden rounded-2xl border bg-card shadow-xs">
        {isLoading && equipments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <RefreshCw className="size-6 animate-spin text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Loading equipment from database...
            </p>
          </div>
        ) : equipments.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No equipment found"
            description="No equipment listings match your filter criteria. Try resetting the filters or add a new piece of equipment."
          >
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          </EmptyState>
        ) : (
          <EquipmentTable
            items={equipments}
            onView={setSelectedItem}
            onDelete={setDeleteTarget}
          />
        )}

        <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{equipments.length}</strong>{" "}
            {equipments.length === 1 ? "listing" : "listings"}
          </span>
          <span className="text-[11px]">Synced with MongoDB Atlas</span>
        </div>
      </div>

      <EquipmentDetailsDialog
        equipment={selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      <DeleteEquipmentDialog
        open={deleteTarget !== null}
        equipmentName={deleteTarget?.name}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  )
}

export default MyEquipmentsList
