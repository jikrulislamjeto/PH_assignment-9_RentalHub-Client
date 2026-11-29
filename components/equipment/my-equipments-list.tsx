"use client"

import * as React from "react"
import Link from "next/link"
import {
  Package,
  Plus,
  Search,
  Filter,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  Layers,
  MapPin,
  X,
  AlertTriangle,
  RefreshCw,
  Database,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { deleteEquipment, getEquipments } from "@/lib/actions/equipments"

// ─── Type matching EquipmentFormData + MongoDB fields ─────────────────────────

export interface EquipmentItem {
  id?: string
  _id?: string
  name: string
  category: string
  description?: string
  price: number
  rentalType: "Daily" | "Weekly" | "Monthly" | string
  quantity: number
  brand?: string
  model?: string
  condition?: "Brand New" | "Excellent" | "Good" | "Fair" | string
  location: string
  imageUrls?: string | string[]
  terms?: string
  status?: "Pending" | "Approved" | "Rejected" | string
  createdAt?: string
}

// ─── Helper to extract first image url ────────────────────────────────────────
function getFirstImageUrl(imageUrls?: string | string[]): string {
  if (!imageUrls) return ""
  if (Array.isArray(imageUrls)) return imageUrls[0] || ""
  return imageUrls.split("\n")[0]?.trim() || ""
}

interface MyEquipmentsListProps {
  initialEquipments?: EquipmentItem[]
}

/**
 * Normalizes a MongoDB document (or API payload) into the shape the UI expects.
 * `_id` is always converted to a plain string so it can be used as a React key
 * and in edit/delete URLs.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeEquipment(item: any): EquipmentItem {
  const rawId = item?._id ?? item?.id

  return {
    _id: item?._id != null ? String(item._id) : undefined,
    id: rawId != null ? String(rawId) : undefined,
    name:
      typeof item?.name === "string" && item.name.trim()
        ? item.name
        : "Untitled equipment",
    category:
      typeof item?.category === "string" && item.category.trim()
        ? item.category
        : "Uncategorized",
    description: item?.description ?? "",
    price: Number(item?.price) || 0,
    rentalType: item?.rentalType || "Daily",
    quantity: Number(item?.quantity) || 1,
    brand: item?.brand ?? "",
    model: item?.model ?? "",
    condition: item?.condition ?? "",
    location: item?.location ?? "",
    imageUrls: item?.imageUrls,
    terms: item?.terms ?? "",
    status: item?.status || "Pending",
    createdAt: item?.createdAt,
  }
}

export function MyEquipmentsList({ initialEquipments = [] }: MyEquipmentsListProps) {
  const [equipments, setEquipments] = React.useState<EquipmentItem[]>(() =>
    initialEquipments.map((item) => normalizeEquipment(item))
  )
  const [isLoading, setIsLoading] = React.useState(false)
  const [isDbLoaded, setIsDbLoaded] = React.useState(initialEquipments.length > 0)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("ALL")
  const [selectedStatus, setSelectedStatus] = React.useState("ALL")
  const [selectedItem, setSelectedItem] = React.useState<EquipmentItem | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<string | null>(null)
  const [notification, setNotification] = React.useState<{
    type: "success" | "info" | "error"
    message: string
  } | null>(null)

  // ── Fetch Equipment from MongoDB / API ──────────────────────────────────────
  const applyEquipmentData = React.useCallback((data: unknown) => {
    if (!Array.isArray(data)) {
      throw new Error("Unexpected response from the equipment API")
    }

    setEquipments(data.map((item) => normalizeEquipment(item)))
    setIsDbLoaded(true)
  }, [])

  const fetchEquipmentData = React.useCallback(async () => {
    try {
      const data = await getEquipments()
      applyEquipmentData(data)
    } catch (err) {
      console.error("Error fetching equipments:", err)
      setNotification({
        type: "error",
        message: "Could not load equipment from the database. Please try again.",
      })
      setTimeout(() => setNotification(null), 4000)
    } finally {
      setIsLoading(false)
    }
  }, [applyEquipmentData])

  const handleRefresh = React.useCallback(() => {
    setIsLoading(true)
    void fetchEquipmentData()
  }, [fetchEquipmentData])

  // The server component already provides a snapshot; refresh it from the API
  // once on mount so the list always reflects the latest database state.
  React.useEffect(() => {
    let cancelled = false

    getEquipments()
      .then((data) => {
        if (!cancelled) applyEquipmentData(data)
      })
      .catch((err) => {
        if (cancelled) return
        // Silent background refresh: the server snapshot is already rendered,
        // so only log here. Explicit refreshes surface the error to the user.
        console.error("Error refreshing equipments:", err)
      })

    return () => {
      cancelled = true
    }
  }, [applyEquipmentData])

  // ── Stats calculation ───────────────────────────────────────────────────────
  const totalCount = equipments.length
  const approvedCount = equipments.filter((e) => e.status === "Approved").length
  const pendingCount = equipments.filter((e) => e.status === "Pending").length
  const totalUnits = equipments.reduce((sum, e) => sum + (Number(e.quantity) || 1), 0)

  // ── Filter logic ───────────────────────────────────────────────────────────
  const filteredEquipments = React.useMemo(() => {
    return equipments.filter((item) => {
      const query = searchQuery.toLowerCase()
      const matchSearch =
        query === "" ||
        item.name?.toLowerCase().includes(query) ||
        item.brand?.toLowerCase().includes(query) ||
        item.model?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query)

      const matchCategory =
        selectedCategory === "ALL" || item.category === selectedCategory

      const matchStatus =
        selectedStatus === "ALL" || item.status === selectedStatus

      return matchSearch && matchCategory && matchStatus
    })
  }, [equipments, searchQuery, selectedCategory, selectedStatus])

  // ── Unique Category List ───────────────────────────────────────────────────
  const categories = React.useMemo(() => {
    const set = new Set(equipments.map((e) => e.category).filter(Boolean))
    return Array.from(set)
  }, [equipments])

  // ── Delete Handler ─────────────────────────────────────────────────────────
  const handleDelete = async (targetId: string) => {
    const item = equipments.find((e) => (e.id || e._id) === targetId)
    setDeleteConfirmId(null)
    setIsLoading(true)

    try {
      await deleteEquipment(targetId)
      setEquipments((prev) => prev.filter((e) => (e.id || e._id) !== targetId))
      setNotification({
        type: "info",
        message: `"${item?.name ?? "Equipment"}" has been deleted from your listings.`,
      })
    } catch (err) {
      console.error("Error deleting equipment:", err)
      setNotification({
        type: "error",
        message: `Could not delete "${item?.name ?? "this equipment"}". Please try again.`,
      })
    } finally {
      setIsLoading(false)
      setTimeout(() => setNotification(null), 4000)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Top Header & Action ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Your Equipment Listings</h1>
            {isDbLoaded && (
              <Badge variant="success" className="gap-1 text-[11px] py-0 px-2 font-normal">
                <Database className="size-3" />
                MongoDB Connected
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your machinery, check verification status, and adjust rental rates.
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

      {/* ── Notification Banner ── */}
      {notification && (
        <div
          role="status"
          className={
            notification.type === "error"
              ? "flex items-center justify-between rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
              : "flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-sm text-sky-700 dark:text-sky-300"
          }
        >
          <div className="flex items-center gap-2">
            {notification.type === "error" ? (
              <AlertTriangle className="size-4 shrink-0 text-destructive" />
            ) : (
              <CheckCircle2 className="size-4 shrink-0 text-sky-500" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* ── Summary Metric Cards ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Total Listings</span>
            <Package className="size-4 text-primary" />
          </div>
          <div className="mt-2 text-2xl font-bold">{totalCount}</div>
          <p className="mt-0.5 text-xs text-muted-foreground">Machines & Tools</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Approved & Live</span>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {approvedCount}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Ready for booking</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Pending Review</span>
            <Clock className="size-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
            {pendingCount}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">Awaiting admin review</p>
        </div>

        <div className="rounded-xl border bg-card p-4 shadow-xs">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Total Inventory</span>
            <Layers className="size-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{totalUnits}</div>
          <p className="mt-0.5 text-xs text-muted-foreground">Units in stock</p>
        </div>
      </div>

      {/* ── Search & Filter Controls ── */}
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by equipment name, brand, model, or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground hidden sm:block" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-9 w-full sm:w-47.5 rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="h-9 w-full sm:w-35 rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="ALL">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* ── Equipment Table Container ── */}
      <div className="rounded-2xl border bg-card shadow-xs overflow-hidden">
        {isLoading && equipments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <RefreshCw className="size-6 animate-spin text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">Loading equipment from database...</p>
          </div>
        ) : filteredEquipments.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Package className="size-6" />
            </div>
            <h3 className="mt-3 text-base font-semibold">No equipment found</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              No equipment listings match your filter criteria. Try resetting the filters or add a new piece of equipment.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery("")
                setSelectedCategory("ALL")
                setSelectedStatus("ALL")
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-190">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-75">Equipment Details</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Rental Rate</TableHead>
                  <TableHead className="text-center">Quantity</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEquipments.map((item) => {
                  const itemKey = item._id || item.id || item.name
                  const imageUrl = getFirstImageUrl(item.imageUrls)

                  return (
                    <TableRow key={itemKey} className="group">
                      {/* Column 1: Equipment Name & Thumbnail */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                            {imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={imageUrl}
                                alt={item.name}
                                className="size-full object-cover transition-transform group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex size-full items-center justify-center text-muted-foreground">
                                <Package className="size-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-foreground text-sm">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {item.brand ? `${item.brand}` : ""}
                              {item.model ? ` • ${item.model}` : ""}
                              {item.condition ? ` (${item.condition})` : ""}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Column 2: Category */}
                      <TableCell>
                        <Badge variant="secondary" className="font-normal text-[11px]">
                          {item.category}
                        </Badge>
                      </TableCell>

                      {/* Column 3: Rental Rate */}
                      <TableCell>
                        <div className="font-medium text-foreground">
                          ৳{Number(item.price).toLocaleString()}
                          <span className="text-xs text-muted-foreground font-normal">
                            {" "}/ {item.rentalType?.toLowerCase() || "day"}
                          </span>
                        </div>
                      </TableCell>

                      {/* Column 4: Available Quantity */}
                      <TableCell className="text-center font-semibold">
                        <span className="inline-flex size-7 items-center justify-center rounded-full bg-muted text-xs">
                          {item.quantity}
                        </span>
                      </TableCell>

                      {/* Column 5: Location */}
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3.5 text-primary/70 shrink-0" />
                          <span className="truncate max-w-32.5">{item.location}</span>
                        </div>
                      </TableCell>

                      {/* Column 6: Status */}
                      <TableCell>
                        {item.status === "Approved" && (
                          <Badge variant="success" className="gap-1 font-medium">
                            <CheckCircle2 className="size-3" />
                            Approved
                          </Badge>
                        )}
                        {item.status === "Pending" && (
                          <Badge variant="warning" className="gap-1 font-medium">
                            <Clock className="size-3" />
                            Pending
                          </Badge>
                        )}
                        {item.status === "Rejected" && (
                          <Badge variant="destructive" className="gap-1 font-medium">
                            <XCircle className="size-3" />
                            Rejected
                          </Badge>
                        )}
                        {!["Approved", "Pending", "Rejected"].includes(item.status || "") && (
                          <Badge variant="outline" className="gap-1 font-medium">
                            {item.status || "Pending"}
                          </Badge>
                        )}
                      </TableCell>

                      {/* Column 7: Actions */}
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* View Details */}
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="View Details"
                            onClick={() => setSelectedItem(item)}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <Eye className="size-4" />
                            <span className="sr-only">View Details</span>
                          </Button>

                          {/* Update / Edit */}
                          <Link href={`/dashboard/owner/add?edit=${itemKey}`}>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              title="Update Equipment"
                              className="text-muted-foreground hover:text-primary"
                            >
                              <Pencil className="size-4" />
                              <span className="sr-only">Update</span>
                            </Button>
                          </Link>

                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Delete Listing"
                            onClick={() => setDeleteConfirmId(itemKey)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Footer info */}
        <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
          <span>
            Showing <strong className="text-foreground">{filteredEquipments.length}</strong> of{" "}
            <strong className="text-foreground">{totalCount}</strong> listings
          </span>
          <span className="text-[11px]">Synced with MongoDB Atlas</span>
        </div>
      </div>

      {/* ── View Details Modal ── */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border bg-card p-6 shadow-xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <Badge variant="secondary" className="mb-1 text-xs">
                  {selectedItem.category}
                </Badge>
                <h3 className="text-lg font-bold">{selectedItem.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {selectedItem.brand} {selectedItem.model ? `• ${selectedItem.model}` : ""}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSelectedItem(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </Button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 py-4 text-sm">
              {/* Image preview */}
              {getFirstImageUrl(selectedItem.imageUrls) && (
                <div className="overflow-hidden rounded-xl border bg-muted aspect-video max-h-52 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getFirstImageUrl(selectedItem.imageUrls)}
                    alt={selectedItem.name}
                    className="size-full object-cover"
                  />
                </div>
              )}

              {/* Pricing & Stock Grid */}
              <div className="grid grid-cols-3 gap-3 rounded-xl bg-muted/40 p-3 text-center">
                <div>
                  <span className="text-[11px] text-muted-foreground">Rental Rate</span>
                  <p className="font-bold text-foreground">
                    ৳{selectedItem.price} / {selectedItem.rentalType}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground">Available Quantity</span>
                  <p className="font-bold text-foreground">{selectedItem.quantity} units</p>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground">Condition</span>
                  <p className="font-bold text-foreground">{selectedItem.condition || "Good"}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Description
                </h4>
                <p className="mt-1 leading-relaxed text-foreground/90">
                  {selectedItem.description || "No description provided."}
                </p>
              </div>

              {/* Location */}
              <div>
                <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                  Location
                </h4>
                <div className="mt-1 flex items-center gap-1.5 text-foreground">
                  <MapPin className="size-4 text-primary" />
                  <span>{selectedItem.location}</span>
                </div>
              </div>

              {/* Rental Terms */}
              {selectedItem.terms && (
                <div>
                  <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                    Rental Terms & Conditions
                  </h4>
                  <p className="mt-1 rounded-lg border bg-muted/30 p-2.5 text-xs text-muted-foreground">
                    {selectedItem.terms}
                  </p>
                </div>
              )}

              {/* Verification Status */}
              <div className="flex items-center justify-between border-t pt-3">
                <span className="text-xs text-muted-foreground">Listing Status:</span>
                {selectedItem.status === "Approved" && (
                  <Badge variant="success">Approved & Active</Badge>
                )}
                {selectedItem.status === "Pending" && (
                  <Badge variant="warning">Under Review</Badge>
                )}
                {selectedItem.status === "Rejected" && (
                  <Badge variant="destructive">Rejected</Badge>
                )}
                {!["Approved", "Pending", "Rejected"].includes(selectedItem.status || "") && (
                  <Badge variant="outline">{selectedItem.status || "Pending"}</Badge>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-2 border-t pt-3">
              <Button variant="outline" size="sm" onClick={() => setSelectedItem(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteConfirmId && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 text-destructive">
              <div className="grid size-10 place-items-center rounded-full bg-destructive/10">
                <AlertTriangle className="size-5" />
              </div>
              <h3 className="text-base font-bold text-foreground">Delete Equipment?</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Are you sure you want to remove this equipment listing? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirmId(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(deleteConfirmId)}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyEquipmentsList
