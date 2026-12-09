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
  ownerId: string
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

/**
 * A registered user as returned by `GET /users` for the admin dashboard.
 *
 * The admin UI only needs these fields, so BSON ids and dates are normalized
 * by `lib/server/user-repository.ts` before they reach a component.
 */
export interface AdminUser {
  id: string
  name: string
  email: string
  image?: string
  role: UserRole
  emailVerified: boolean
  createdAt?: string
  updatedAt?: string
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

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled"
  | "Rejected"

export type PaymentStatus =
  | "Unpaid"
  | "Pending"
  | "Paid"
  | "Refunded"
  | "Failed"

/**
 * A rental booking stored in the `bookings` collection.
 *
 * Equipment, customer and owner details are snapshotted at booking time so the
 * customer's booking history keeps working even if a listing is edited or
 * removed later.
 */
export interface EquipmentBooking {
  id?: string
  _id?: string

  // Equipment snapshot
  equipmentId: string
  equipmentName: string
  equipmentImage?: string
  equipmentCategory?: string
  equipmentBrand?: string
  equipmentModel?: string

  // Customer snapshot
  userId: string
  userName?: string
  userEmail: string
  contactNumber?: string
  deliveryAddress?: string

  // Owner snapshot
  ownerId?: string
  ownerName?: string
  ownerEmail?: string
  companyName: string

  // Rental details
  rentalType?: string
  pricePerUnit?: number
  quantity: number
  rentalUnits?: number
  startDate: string
  endDate: string
  totalAmount?: number
  notes?: string

  // Booking / payment state
  /** Booking lifecycle status (Pending, Confirmed, Active, ...). */
  status?: BookingStatus | string
  paymentStatus?: PaymentStatus | string
  paymentMethod?: string
  transactionId?: string

  /** When the booking was placed (the "Booking Date" column). */
  createdAt?: string
  updatedAt?: string
}

/** Backwards-compatible alias for the booking model. */
export type BookingItem = EquipmentBooking

/** The payload accepted by the `createBooking` server action. */
export interface CreateBookingPayload {
  equipmentId: string
  startDate: string
  endDate: string
  quantity: number
  contactNumber: string
  deliveryAddress: string
  notes?: string
}
