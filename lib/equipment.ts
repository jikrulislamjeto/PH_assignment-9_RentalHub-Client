import type { EquipmentItem } from "@/types"

/** Returns the first image URL from either a string list or a newline string. */
export function getFirstImageUrl(imageUrls?: string | string[]): string {
  if (!imageUrls) return ""
  if (Array.isArray(imageUrls)) return imageUrls[0] || ""
  return imageUrls.split("\n")[0]?.trim() || ""
}

/** A stable key for React lists and edit/delete URLs. */
export function getEquipmentKey(item: EquipmentItem): string {
  return item.id || item._id || item.name
}

/** Equipment is available while it still has units in stock. */
export function isEquipmentAvailable(
  item: Pick<EquipmentItem, "quantity">
): boolean {
  return Number(item.quantity) > 0
}

function toText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value
  if (value === null || value === undefined) return fallback
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  return fallback
}

function normalizeImageUrls(value: unknown): string | string[] | undefined {
  if (Array.isArray(value)) return value.map((entry) => String(entry))
  if (typeof value === "string") return value
  return undefined
}

/**
 * Normalizes a MongoDB document (or API payload) into the shape the UI
 * expects. `_id` is always converted to a plain string so it can be used as a
 * React key and inside edit/delete URLs.
 */
export function normalizeEquipment(item: unknown): EquipmentItem {
  const raw = (item && typeof item === "object" ? item : {}) as Record<string, unknown>
  const rawId = raw._id ?? raw.id

  return {
    _id: raw._id != null ? String(raw._id) : undefined,
    id: rawId != null ? String(rawId) : undefined,
    name: toText(raw.name).trim() || "Untitled equipment",
    category: toText(raw.category).trim() || "Uncategorized",
    description: toText(raw.description),
    price: Number(raw.price) || 0,
    rentalType: toText(raw.rentalType, "Daily") || "Daily",
    quantity: raw.quantity == null ? 1 : Number(raw.quantity) || 0,
    brand: toText(raw.brand),
    model: toText(raw.model),
    condition: toText(raw.condition),
    location: toText(raw.location),
    imageUrls: normalizeImageUrls(raw.imageUrls),
    terms: toText(raw.terms),
    status: toText(raw.status, "Pending") || "Pending",
    owner:
      raw.owner && typeof raw.owner === "object"
        ? (raw.owner as EquipmentItem["owner"])
        : undefined,
    companyName: toText(raw.companyName) || undefined,
    createdAt: raw.createdAt != null ? String(raw.createdAt) : undefined,
  }
}

/** Context-aware status label ("Under Review" vs "Pending"). */
export function getStatusLabel(
  status?: string,
  context: "listing" | "verification" = "listing"
): string {
  if (context === "verification") {
    if (status === "Approved") return "Approved & Active"
    if (status === "Pending") return "Under Review"
    if (status === "Rejected") return "Rejected"
  }

  return status || "Pending"
}
