"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Package,
  Tag,
  DollarSign,
  FileText,
  MapPin,
  Layers,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
  Plus,
  Wrench,
  Image as ImageIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useSession } from "@/lib/auth-client"
import { createEquipment } from "@/lib/actions/equipments"

// ─── Types ───────────────────────────────────────────────────────────────────

export interface EquipmentFormData {
  name: string
  category: string
  description: string
  price: string
  rentalType: string
  quantity: string
  brand: string
  model: string
  condition: string
  location: string
  imageUrls: string
  terms: string
}

type Notification = {
  type: "success" | "error"
  message: string
  details?: string
}

// ─── Constants ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
  "Cleaning Equipment",
  "Material Handling",
  "Power Equipment",
]

const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"]

const CONDITIONS = [
  { label: "Brand New", value: "New" },
  { label: "Excellent", value: "Excellent" },
  { label: "Good", value: "Good" },
  { label: "Fair", value: "Fair" },
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

const selectClass =
  "h-8 w-full appearance-none rounded-lg border border-input bg-background px-3 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"

// ─── Component ───────────────────────────────────────────────────────────────

export function AddEquipmentForm() {
  const router = useRouter()
  const { data: session } = useSession()

  const [form, setForm] = React.useState<EquipmentFormData>({
    name: "",
    category: "Construction Equipment",
    description: "",
    price: "100",
    rentalType: "Daily",
    quantity: "1",
    brand: "",
    model: "",
    condition: "Excellent",
    location: "",
    imageUrls: "",
    terms: "",
  })

  const [isLoading, setIsLoading] = React.useState(false)
  const [notification, setNotification] = React.useState<Notification | null>(null)

  // ── Generic field setter ───────────────────────────────────────────────────

  function set(key: keyof EquipmentFormData) {
    return (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => setForm((prev) => ({ ...prev, [key]: e.target.value }))
  }

  // ── Submit ─────────────────────────────────────────────────────────────────

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!form.name.trim() || !form.category || !form.location.trim() || !form.price) {
      setNotification({
        type: "error",
        message: "Missing Required Fields",
        details: "Name, category, price, and location are required.",
      })
      return
    }

    if (isNaN(Number(form.price)) || Number(form.price) <= 0) {
      setNotification({
        type: "error",
        message: "Invalid Price",
        details: "Rental price must be a positive number.",
      })
      return
    }

    setIsLoading(true)
    setNotification(null)

    const payload = {
      ...form,
      name: form.name.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity) || 1,
      imageUrls: form.imageUrls.trim(),
      terms: form.terms.trim(),
      status: "Pending",
      owner: {
        id: session?.user?.id || "",
        name: session?.user?.name || "Equipment Owner",
        email: session?.user?.email || "",
        image: session?.user?.image || "",
      },
      createdAt: new Date().toISOString(),
    }

    try {
      const result = await createEquipment(payload)
      console.log("[Add Equipment] Saved to database:", result)

      setNotification({
        type: "success",
        message: "Equipment Listed Successfully!",
        details: `"${payload.name}" has been saved to the database.`,
      })

      setTimeout(() => router.push("/dashboard/owner/equipment"), 1200)
    } catch (err: unknown) {
      console.error("[Add Equipment] Save error:", err)
      const errorMsg =
        err instanceof Error ? err.message : "Failed to save equipment. Please check database connection."
      setNotification({
        type: "error",
        message: "Failed to Add Equipment",
        details: errorMsg,
      })
    } finally {
      setIsLoading(false)
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Package className="size-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">List New Machinery or Gear</h1>
          <p className="text-xs text-muted-foreground">
            Provide accurate specs, images, and rental rates to get verified and rented faster.
          </p>
        </div>
      </div>

      {/* Notification Banner */}
      {notification && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-3 rounded-xl border p-3.5 text-sm ${
            notification.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <div className="flex-1">
            <p className="font-semibold">{notification.message}</p>
            {notification.details && (
              <p className="mt-0.5 text-xs opacity-80">{notification.details}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Dismiss"
            className="opacity-50 transition-opacity hover:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border bg-card p-6 shadow-sm space-y-5"
      >
        {/* ── Row 1: Name + Category ── */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="eq-name" required>
              Equipment Name
            </Label>
            <Input
              id="eq-name"
              name="name"
              placeholder="e.g. Caterpillar Excavator 320D"
              value={form.name}
              onChange={set("name")}
              icon={<Package className="size-4" />}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eq-category" required>
              Category
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 z-10 -translate-y-1/2 text-muted-foreground">
                <Layers className="size-4" />
              </span>
              <select
                id="eq-category"
                name="category"
                value={form.category}
                onChange={set("category")}
                required
                className={`${selectClass} pl-10`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ── Description ── */}
        <div className="space-y-1.5">
          <Label htmlFor="eq-description" required>
            <FileText className="mr-1 inline size-3.5 opacity-70" />
            Description
          </Label>
          <Textarea
            id="eq-description"
            name="description"
            rows={3}
            placeholder="Detailed equipment specifications, power, dimensions, operational advice..."
            value={form.description}
            onChange={set("description")}
            required
          />
        </div>

        {/* ── Row 2: Price + Rental Type + Quantity ── */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="eq-price" required>
              Rental Price (৳ / $)
            </Label>
            <Input
              id="eq-price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={set("price")}
              icon={<DollarSign className="size-4" />}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eq-rental-type" required>
              Rental Type
            </Label>
            <select
              id="eq-rental-type"
              name="rentalType"
              value={form.rentalType}
              onChange={set("rentalType")}
              required
              className={selectClass}
            >
              {RENTAL_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eq-quantity" required>
              Available Quantity
            </Label>
            <Input
              id="eq-quantity"
              name="quantity"
              type="number"
              min="1"
              step="1"
              value={form.quantity}
              onChange={set("quantity")}
              icon={<Tag className="size-4" />}
              required
            />
          </div>
        </div>

        {/* ── Row 3: Brand + Model + Condition ── */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="eq-brand">Brand</Label>
            <Input
              id="eq-brand"
              name="brand"
              placeholder="e.g. Caterpillar, Canon"
              value={form.brand}
              onChange={set("brand")}
              icon={<Wrench className="size-4" />}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eq-model">Model</Label>
            <Input
              id="eq-model"
              name="model"
              placeholder="e.g. CAT 320D"
              value={form.model}
              onChange={set("model")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eq-condition">Condition</Label>
            <select
              id="eq-condition"
              name="condition"
              value={form.condition}
              onChange={set("condition")}
              className={selectClass}
            >
              {CONDITIONS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Location ── */}
        <div className="space-y-1.5">
          <Label htmlFor="eq-location" required>
            Location (City, Area)
          </Label>
          <Input
            id="eq-location"
            name="location"
            placeholder="e.g. Dhaka, Bangladesh"
            value={form.location}
            onChange={set("location")}
            icon={<MapPin className="size-4" />}
            required
          />
        </div>

        {/* ── Images ── */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="size-4 text-muted-foreground" />
            <Label htmlFor="eq-images" className="mb-0">
              Equipment Images
            </Label>
          </div>
          <Textarea
            id="eq-images"
            name="imageUrls"
            rows={2}
            placeholder={"https://example.com/image1.jpg\nhttps://example.com/image2.jpg"}
            value={form.imageUrls}
            onChange={set("imageUrls")}
          />
          <p className="text-xs text-muted-foreground">
            Add image URLs — one per line (optional).
          </p>
        </div>

        {/* ── Rental Terms ── */}
        <div className="space-y-1.5">
          <Label htmlFor="eq-terms">Rental Terms & Conditions</Label>
          <Textarea
            id="eq-terms"
            name="terms"
            rows={2}
            placeholder="Operator requirements, fuel policies, deposit instructions..."
            value={form.terms}
            onChange={set("terms")}
          />
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center gap-3 pt-1">
          <Button type="submit" disabled={isLoading} size="lg" className="gap-2">
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving to Database...
              </>
            ) : (
              <>
                <Plus className="size-4" />
                Publish Equipment
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
