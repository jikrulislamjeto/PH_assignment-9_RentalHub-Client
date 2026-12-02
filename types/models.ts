/**
 * Shared data models.
 *
 * Single source of truth for the domain shapes used across the client. Keep
 * `EquipmentFilters` in sync with the query contract documented in
 * `rentalhub-server/index.js`.
 */

import type { LucideIcon } from "lucide-react"

// ─── Equipment ────────────────────────────────────────────────────────────────

export type EquipmentStatus = "Pending" | "Approved" | "Rejected"

export type RentalType = "Daily" | "Weekly" | "Monthly"

export type EquipmentCondition = "New" | "Brand New" | "Excellent" | "Good" | "Fair"

export type EquipmentSort =
  | "newest"
  | "oldest"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"

export type EquipmentAvailability = "available" | "unavailable"

/** The owner snapshot stored on an equipment document. */
export interface EquipmentOwner {
  id: string
  name: string
  email: string
  image: string
  /** Optional company / business name shown on bookings. */
  companyName?: string
}

/**
 * A normalized equipment record as used by the UI. Strings are liberal
 * (`status: string` rather than only the union) so documents created before
 * the union existed keep working.
 */
export interface EquipmentItem {
  id?: string
  _id?: string
  name: string
  category: string
  description?: string
  price: number
  rentalType: RentalType | string
  quantity: number
  brand?: string
  model?: string
  condition?: EquipmentCondition | string
  location: string
  imageUrls?: string | string[]
  terms?: string
  status?: EquipmentStatus | string
  owner?: EquipmentOwner
  /** Optional company / business name supplied by the owner. */
  companyName?: string
  createdAt?: string
}

/** The string-shaped model used by the add/edit form inputs. */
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

/** The payload sent to POST /equipments. */
export interface EquipmentPayload
  extends Omit<EquipmentFormData, "price" | "quantity"> {
  price: number | string
  quantity: number | string
  status?: string
  owner?: EquipmentOwner
  createdAt?: string
  [key: string]: unknown
}

/**
 * Supported `GET /equipments` query filters.
 * Every field is optional; omitted fields are ignored.
 */
export interface EquipmentFilters {
  search?: string
  category?: string
  status?: string
  rentalType?: string
  condition?: string
  location?: string
  ownerId?: string
  minPrice?: number
  maxPrice?: number
  sort?: EquipmentSort
  availability?: EquipmentAvailability
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export type UserRole = "Customer" | "Owner" | "Admin"

export interface SignInData {
  email: string
  password: string
  rememberMe: boolean
  submittedAt: string
}

export interface SignUpData {
  name: string
  email: string
  photoUrl: string
  role: UserRole
  password: string
  agreeTerms: boolean
  submittedAt: string
}

// ─── Navigation & dashboard ───────────────────────────────────────────────────

export type DashboardRole = UserRole

export type NavItem = {
  label: string
  href: string
}

export type DashboardMenuItem = {
  id: string
  name: string
  url: string
  icon: LucideIcon
  /** Overview links should only highlight on an exact match, not on their sub-pages. */
  exact?: boolean
}

// ─── Notifications ────────────────────────────────────────────────────────────

export type NotificationType = "success" | "error" | "info"

/** A user-facing notification (banner, toast, etc.). */
export interface NotificationMessage {
  type: NotificationType
  message: string
  details?: string
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export type BookingStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled"

export type PaymentStatus = "Unpaid" | "Paid" | "Refunded"

/** A booking document stored in the `bookings` collection. */
export interface BookingItem {
  id?: string
  equipmentId: string
  userId: string
  userEmail: string
  equipmentName: string
  companyName: string
  ownerId?: string
  rentalType?: string
  pricePerUnit?: number
  quantity: number
  rentalUnits?: number
  startDate: string
  endDate: string
  contactNumber?: string
  deliveryAddress?: string
  notes?: string
  totalAmount?: number
  status?: BookingStatus | string
  paymentStatus?: PaymentStatus | string
  createdAt?: string
}

/** The payload accepted by `POST /api/bookings`. */
export interface CreateBookingPayload {
  equipmentId: string
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
}
