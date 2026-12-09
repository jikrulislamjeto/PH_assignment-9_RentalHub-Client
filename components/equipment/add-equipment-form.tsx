"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  DollarSign,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Package,
  Plus,
  Tag,
  Wrench,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NotificationBanner } from "@/components/ui/notification-banner"
import { Textarea } from "@/components/ui/textarea"
import { FormField, SelectField } from "@/components/forms/form-field"
import { useSession } from "@/lib/auth-client"
import { createEquipment } from "@/lib/actions/equipments"
import {
  EQUIPMENT_CATEGORY_OPTIONS,
  EQUIPMENT_CONDITIONS,
  RENTAL_TYPE_OPTIONS,
} from "@/lib/constants/equipment"
import type {
  EquipmentFormData,
  EquipmentPayload,
  NotificationMessage,
} from "@/types"

// Kept for backwards compatibility with existing imports.
export type { EquipmentFormData } from "@/types"

export function AddEquipmentForm() {
  const router = useRouter()
  const { data: session } = useSession()

  const [form, setForm] = React.useState<EquipmentFormData>({
    name: "",
    category: "Construction Equipment",
    ownerId: session?.user?.id || "",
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
  const [notification, setNotification] =
    React.useState<NotificationMessage | null>(null)

  // ── Generic field setter ───────────────────────────────────────────────────

  function set(key: keyof EquipmentFormData) {
    return (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => setForm((prev) => ({ ...prev, [key]: event.target.value }))
  }

  function setField<K extends keyof EquipmentFormData>(
    key: K,
    value: EquipmentFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  // ── Submit ─────────────────────────────────────────────────────────────────

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      !form.name.trim() ||
      !form.category ||
      !form.location.trim() ||
      !form.price
    ) {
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

    const payload: EquipmentPayload = {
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
        err instanceof Error
          ? err.message
          : "Failed to save equipment. Please check database connection."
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
          <h1 className="text-xl font-semibold tracking-tight">
            List New Machinery or Gear
          </h1>
          <p className="text-xs text-muted-foreground">
            Provide accurate specs, images, and rental rates to get verified and
            rented faster.
          </p>
        </div>
      </div>

      <NotificationBanner
        notification={notification}
        onDismiss={() => setNotification(null)}
      />

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm"
      >
        {/* ── Row 1: Name + Category ── */}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Equipment Name" htmlFor="eq-name" required>
            <Input
              id="eq-name"
              name="name"
              placeholder="e.g. Caterpillar Excavator 320D"
              value={form.name}
              onChange={set("name")}
              icon={<Package className="size-4" />}
              required
            />
          </FormField>

          <SelectField
            id="eq-category"
            name="category"
            label="Category"
            required
            value={form.category}
            onChange={(value) => setField("category", value)}
            options={EQUIPMENT_CATEGORY_OPTIONS}
            icon={<Layers className="size-4" />}
          />
        </div>

        {/* ── Description ── */}
        <FormField
          htmlFor="eq-description"
          label={
            <>
              <FileText className="mr-1 inline size-3.5 opacity-70" />
              Description
            </>
          }
          required
        >
          <Textarea
            id="eq-description"
            name="description"
            rows={3}
            placeholder="Detailed equipment specifications, power, dimensions, operational advice..."
            value={form.description}
            onChange={set("description")}
            required
          />
        </FormField>

        {/* ── Row 2: Price + Rental Type + Quantity ── */}
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            label="Rental Price (৳ / $)"
            htmlFor="eq-price"
            required
          >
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
          </FormField>

          <SelectField
            id="eq-rental-type"
            name="rentalType"
            label="Rental Type"
            required
            value={form.rentalType}
            onChange={(value) => setField("rentalType", value)}
            options={RENTAL_TYPE_OPTIONS}
          />

          <FormField
            label="Available Quantity"
            htmlFor="eq-quantity"
            required
          >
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
          </FormField>
        </div>

        {/* ── Row 3: Brand + Model + Condition ── */}
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label="Brand" htmlFor="eq-brand">
            <Input
              id="eq-brand"
              name="brand"
              placeholder="e.g. Caterpillar, Canon"
              value={form.brand}
              onChange={set("brand")}
              icon={<Wrench className="size-4" />}
            />
          </FormField>

          <FormField label="Model" htmlFor="eq-model">
            <Input
              id="eq-model"
              name="model"
              placeholder="e.g. CAT 320D"
              value={form.model}
              onChange={set("model")}
            />
          </FormField>

          <SelectField
            id="eq-condition"
            name="condition"
            label="Condition"
            value={form.condition}
            onChange={(value) => setField("condition", value)}
            options={EQUIPMENT_CONDITIONS}
          />
        </div>

        {/* ── Location ── */}
        <FormField
          label="Location (City, Area)"
          htmlFor="eq-location"
          required
        >
          <Input
            id="eq-location"
            name="location"
            placeholder="e.g. Dhaka, Bangladesh"
            value={form.location}
            onChange={set("location")}
            icon={<MapPin className="size-4" />}
            required
          />
        </FormField>

        {/* ── Images ── */}
        <FormField
          htmlFor="eq-images"
          label={
            <span className="inline-flex items-center gap-2">
              <ImageIcon className="size-4 text-muted-foreground" />
              Equipment Images
            </span>
          }
          hint="Add image URLs — one per line (optional)."
        >
          <Textarea
            id="eq-images"
            name="imageUrls"
            rows={2}
            placeholder={
              "https://example.com/image1.jpg\nhttps://example.com/image2.jpg"
            }
            value={form.imageUrls}
            onChange={set("imageUrls")}
          />
        </FormField>

        {/* ── Rental Terms ── */}
        <FormField
          label="Rental Terms & Conditions"
          htmlFor="eq-terms"
        >
          <Textarea
            id="eq-terms"
            name="terms"
            rows={2}
            placeholder="Operator requirements, fuel policies, deposit instructions..."
            value={form.terms}
            onChange={set("terms")}
          />
        </FormField>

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
