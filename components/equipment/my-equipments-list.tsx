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
  ArrowUpDown,
  ExternalLink,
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

// ─── Type matching EquipmentFormData + DB fields ─────────────────────────────

export interface EquipmentItem {
  id: string
  name: string
  category: string
  description: string
  price: number
  rentalType: "Daily" | "Weekly" | "Monthly"
  quantity: number
  brand: string
  model: string
  condition: "Brand New" | "Excellent" | "Good" | "Fair"
  location: string
  imageUrls: string
  terms: string
  status: "Pending" | "Approved" | "Rejected"
  createdAt: string
}

// ─── Realistic Dummy Data ────────────────────────────────────────────────────

const INITIAL_DUMMY_EQUIPMENTS: EquipmentItem[] = [
  {
    id: "eq-101",
    name: "Caterpillar 320D Hydraulic Excavator",
    category: "Construction Equipment",
    description:
      "Heavy duty 20-ton crawler excavator equipped with heavy rock bucket. Fully serviced, optimal for trenching, foundation digging, and demolition work.",
    price: 350,
    rentalType: "Daily",
    quantity: 2,
    brand: "Caterpillar",
    model: "320D",
    condition: "Excellent",
    location: "Dhaka, Bangladesh",
    imageUrls:
      "https://images.unsplash.com/photo-1579829366248-204fe8413f31?auto=format&fit=crop&w=600&q=80",
    terms: "Security deposit required. Fuel to be covered by renter. Operator can be provided upon request.",
    status: "Approved",
    createdAt: "2026-11-18T10:30:00Z",
  },
  {
    id: "eq-102",
    name: "Sony FX6 Cinema Camera Package",
    category: "Photography Equipment",
    description:
      "Full-frame 4K cinema line camera kit including 24-70mm f/2.8 GM lens, 2x 160GB CFexpress cards, 3x BP-U60 batteries, and top handle audio unit.",
    price: 120,
    rentalType: "Daily",
    quantity: 3,
    brand: "Sony",
    model: "FX6",
    condition: "Brand New",
    location: "Chittagong, Bangladesh",
    imageUrls:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80",
    terms: "NID copy and valid corporate verification mandatory. Insurance covered.",
    status: "Approved",
    createdAt: "2026-11-19T14:15:00Z",
  },
  {
    id: "eq-103",
    name: "John Deere 5075E Utility Tractor",
    category: "Agriculture Equipment",
    description:
      "75 HP 4WD utility agricultural tractor suitable for heavy tilling, rotary cutting, and large trailer haulage. Low engine hours.",
    price: 180,
    rentalType: "Daily",
    quantity: 1,
    brand: "John Deere",
    model: "5075E",
    condition: "Good",
    location: "Bogura, Bangladesh",
    imageUrls:
      "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=600&q=80",
    terms: "Experienced operator required. Maintenance check performed before and after dispatch.",
    status: "Pending",
    createdAt: "2026-11-20T08:45:00Z",
  },
  {
    id: "eq-104",
    name: "Cummins 100 kVA Silent Diesel Generator",
    category: "Power Equipment",
    description:
      "Soundproof 3-phase commercial silent diesel generator. Reliable power backup for mega events, outdoor film shoots, and construction sites.",
    price: 900,
    rentalType: "Weekly",
    quantity: 2,
    brand: "Cummins",
    model: "C100D5",
    condition: "Excellent",
    location: "Dhaka, Bangladesh",
    imageUrls:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
    terms: "Delivery and technical setup arranged. Fuel refilling responsibility of client.",
    status: "Approved",
    createdAt: "2026-11-15T12:00:00Z",
  },
  {
    id: "eq-105",
    name: "Toyota 3-Ton Counterbalance Forklift",
    category: "Material Handling",
    description:
      "Reliable internal combustion pneumatic forklift. Lifting height up to 4.5m with side shifter. Suitable for warehouse and factory loading.",
    price: 95,
    rentalType: "Daily",
    quantity: 4,
    brand: "Toyota",
    model: "8FD30",
    condition: "Fair",
    location: "Gazipur, Bangladesh",
    imageUrls:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
    terms: "Safety gear and licensed forklift driver needed.",
    status: "Pending",
    createdAt: "2026-11-21T09:10:00Z",
  },
  {
    id: "eq-106",
    name: "DJI Inspire 3 Drone Cinema Kit",
    category: "Photography Equipment",
    description:
      "Professional 8K full-frame cinema drone with dual-operator support, RTK waypoint navigation, and centimeter-level precision.",
    price: 450,
    rentalType: "Daily",
    quantity: 1,
    brand: "DJI",
    model: "Inspire 3",
    condition: "Brand New",
    location: "Sylhet, Bangladesh",
    imageUrls:
      "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=600&q=80",
    terms: "Civil Aviation permit required for commercial flight. Certified pilot mandatory.",
    status: "Rejected",
    createdAt: "2026-11-12T16:20:00Z",
  },
]

export function MyEquipmentsList() {
  const [equipments, setEquipments] = React.useState<EquipmentItem[]>(INITIAL_DUMMY_EQUIPMENTS)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState("ALL")
  const [selectedStatus, setSelectedStatus] = React.useState("ALL")
  const [selectedItem, setSelectedItem] = React.useState<EquipmentItem | null>(null)
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<string | null>(null)
  const [notification, setNotification] = React.useState<{
    type: "success" | "info"
    message: string
  } | null>(null)

  // ── Stats calculation ───────────────────────────────────────────────────────
  const totalCount = equipments.length
  const approvedCount = equipments.filter((e) => e.status === "Approved").length
  const pendingCount = equipments.filter((e) => e.status === "Pending").length
  const totalUnits = equipments.reduce((sum, e) => sum + e.quantity, 0)

  // ── Filter logic ───────────────────────────────────────────────────────────
  const filteredEquipments = React.useMemo(() => {
    return equipments.filter((item) => {
      const matchSearch =
        searchQuery === "" ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase())

      const matchCategory =
        selectedCategory === "ALL" || item.category === selectedCategory

      const matchStatus =
        selectedStatus === "ALL" || item.status === selectedStatus

      return matchSearch && matchCategory && matchStatus
    })
  }, [equipments, searchQuery, selectedCategory, selectedStatus])

  // ── Category List extracted from items ──────────────────────────────────────
  const categories = React.useMemo(() => {
    const set = new Set(equipments.map((e) => e.category))
    return Array.from(set)
  }, [equipments])

  // ── Delete Handler ─────────────────────────────────────────────────────────
  const handleDelete = (id: string) => {
    const item = equipments.find((e) => e.id === id)
    setEquipments((prev) => prev.filter((e) => e.id !== id))
    setDeleteConfirmId(null)
    setNotification({
      type: "info",
      message: `"${item?.name ?? "Equipment"}" has been deleted from your listings.`,
    })
    setTimeout(() => setNotification(null), 4000)
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Top Header & Action ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your Equipment Listings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your rented gear, check verification status, and adjust rental rates.
          </p>
        </div>
        <Link href="/dashboard/owner/add">
          <Button size="lg" className="w-full sm:w-auto gap-2 shadow-sm">
            <Plus className="size-4" />
            <span>Add New Equipment</span>
          </Button>
        </Link>
      </div>

      {/* ── Notification Banner ── */}
      {notification && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-sm text-sky-700 dark:text-sky-300"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0 text-sky-500" />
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
            <span className="text-xs font-medium">Total Available Units</span>
            <Layers className="size-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold">{totalUnits}</div>
          <p className="mt-0.5 text-xs text-muted-foreground">In active stock</p>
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
            className="h-9 w-full sm:w-[190px] rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            className="h-9 w-full sm:w-[140px] rounded-lg border border-input bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        {filteredEquipments.length === 0 ? (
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
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">Equipment Details</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Rental Rate</TableHead>
                  <TableHead className="text-center">Quantity</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEquipments.map((item) => (
                  <TableRow key={item.id} className="group">
                    {/* Column 1: Equipment Name & Thumbnail */}
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                          {item.imageUrls ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrls.split("\n")[0]}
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
                        ৳{item.price.toLocaleString()}
                        <span className="text-xs text-muted-foreground font-normal">
                          {" "}/ {item.rentalType.toLowerCase()}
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
                        <span className="truncate max-w-[130px]">{item.location}</span>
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
                        <Link href={`/dashboard/owner/add?edit=${item.id}`}>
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
                          onClick={() => setDeleteConfirmId(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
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
          <span className="text-[11px]">Updated live from owner database</span>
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
              {selectedItem.imageUrls && (
                <div className="overflow-hidden rounded-xl border bg-muted aspect-video max-h-52 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedItem.imageUrls.split("\n")[0]}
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
                  <p className="font-bold text-foreground">{selectedItem.condition}</p>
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
