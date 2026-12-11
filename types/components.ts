/**
 * Shared component prop types.
 *
 * Only the prop shapes of the app's own reusable components live here. The
 * low-level `components/ui/*` primitives keep their types next to the
 * primitive they wrap, since they derive from `React.ComponentProps`.
 */

import type * as React from "react"
import type { LucideIcon } from "lucide-react"

import type {
  AdminUser,
  BookingStatus,
  EquipmentBooking,
  EquipmentFilters,
  EquipmentItem,
  NotificationMessage,
  SignInData,
  SignUpData,
  UserRole,
} from "./models"

// ─── UI surfaces ──────────────────────────────────────────────────────────────

export type NotificationVariant = "default" | "dark"

export interface NotificationBannerProps {
  notification: NotificationMessage | null
  onDismiss?: () => void
  /** `dark` matches the darker auth cards; `default` matches the app surfaces. */
  variant?: NotificationVariant
  className?: string
}

export type StatTone = "default" | "success" | "warning" | "info"

export interface StatCardProps {
  label: string
  value: number | string
  hint?: string
  icon: LucideIcon
  tone?: StatTone
  className?: string
}

export interface ModalProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  className?: string
  /** id of the element that labels the dialog (for screen readers). */
  labelledBy?: string
}

export interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  children?: React.ReactNode
  className?: string
}

// ─── Forms ────────────────────────────────────────────────────────────────────

export interface FormFieldProps {
  label: React.ReactNode
  htmlFor: string
  required?: boolean
  hint?: string
  className?: string
  children: React.ReactNode
}

export interface SelectOption {
  label: string
  value: string
}

export interface SelectFieldProps {
  id: string
  name?: string
  label: React.ReactNode
  required?: boolean
  value: string
  onChange: (value: string) => void
  options: readonly SelectOption[]
  /** Optional leading icon, rendered inside the field. */
  icon?: React.ReactNode
  disabled?: boolean
  className?: string
}

export interface FilterSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  label: string
  options: readonly SelectOption[]
  /** Submit the surrounding GET form as soon as the value changes. */
  autoSubmit?: boolean
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthCardProps {
  mode: "signin" | "signup"
  title: string
  subtitle: string
  /** Same-origin path to return to after authentication. */
  redirectTo?: string
  children: React.ReactNode
}

export interface GoogleButtonProps {
  label: string
  onClick?: () => void
  disabled?: boolean
  /** Where Better Auth sends the user after a successful OAuth sign-in. */
  callbackURL?: string
}

export interface SignInFormProps {
  onDataCollected?: (data: SignInData) => void
  /** Same-origin path to return to after a successful sign-in. */
  redirectTo?: string
}

export interface SignUpFormProps {
  onDataCollected?: (data: SignUpData) => void
  /** Same-origin path to keep through sign-up and the following sign-in. */
  redirectTo?: string
}

// ─── Equipment ────────────────────────────────────────────────────────────────

export interface MyEquipmentsListProps {
  initialEquipments?: EquipmentItem[]
  /** When set, every fetch is scoped to this owner's listings. */
  ownerId?: string
}

export interface EquipmentFilterBarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  category: string
  onCategoryChange: (value: string) => void
  status: string
  onStatusChange: (value: string) => void
  categories?: readonly string[]
  statuses?: readonly string[]
}

export interface EquipmentStatsProps {
  items: EquipmentItem[]
}

export interface EquipmentStatusBadgeProps {
  status?: string
  /** Override the visible label (e.g. "Under Review" in the details dialog). */
  label?: string
  showIcon?: boolean
  className?: string
}

export interface EquipmentTableProps {
  items: EquipmentItem[]
  onView: (item: EquipmentItem) => void
  onDelete: (item: EquipmentItem) => void
  /** Builds the edit URL; defaults to the add page in edit mode. */
  editHref?: (item: EquipmentItem) => string
}

export interface EquipmentDetailsDialogProps {
  equipment: EquipmentItem | null
  onClose: () => void
}

export interface DeleteEquipmentDialogProps {
  open: boolean
  equipmentName?: string
  onCancel: () => void
  onConfirm: () => void
  isDeleting?: boolean
}

export interface EquipmentAvailabilityBadgeProps {
  available: boolean
  className?: string
}

export interface EquipmentCardProps {
  item: EquipmentItem
  /** When provided, "View Details" calls this instead of navigating. */
  onView?: (item: EquipmentItem) => void
  /** Optional details link used when no `onView` handler is given. */
  href?: string
}

export interface EquipmentBrowseGridProps {
  items: EquipmentItem[]
  basePath?: string
}

export interface EquipmentBrowseFiltersProps {
  filters: EquipmentFilters
  basePath?: string
}

export interface EquipmentBookingCardProps {
  equipment: EquipmentItem
  /** Role from the authenticated session ("Customer" can book). */
  userRole?: string
}

// ─── Bookings dashboard ───────────────────────────────────────────────────────

export interface BookingStatusBadgeProps {
  status?: string
  /** Which status family to render. Defaults to the booking lifecycle. */
  kind?: "booking" | "payment"
  className?: string
}

export interface BookingTableProps {
  bookings: EquipmentBooking[]
}

export interface MyBookingsListProps {
  initialBookings?: EquipmentBooking[]
}

/** One equipment listing plus the booking counts shown in the owner table. */
export interface OwnerRentalSummary {
  equipment: EquipmentItem
  totalBookings: number
  pendingBookings: number
}

export interface OwnerRentalsTableProps {
  rows: OwnerRentalSummary[]
}

export interface OwnerBookingsTableProps {
  bookings: EquipmentBooking[]
  /** Booking currently being saved, so its row can show a busy state. */
  updatingBookingId?: string | null
  onStatusChange: (booking: EquipmentBooking, status: BookingStatus) => void
}

export interface OwnerBookingsManagerProps {
  equipmentName: string
  initialBookings?: EquipmentBooking[]
}

// ─── Admin: users ─────────────────────────────────────────────────────────────

export interface UserRoleBadgeProps {
  role?: string
  className?: string
}

export interface UserRoleToggleProps {
  /** Used in the control's accessible label ("Change role for ..."). */
  userName: string
  value: UserRole
  disabled?: boolean
  onChange: (role: UserRole) => void
}

export interface AdminUsersTableProps {
  users: AdminUser[]
  /** User whose role is currently being saved, so the row can be disabled. */
  updatingUserId?: string | null
  /** Signed-in admin; their own role control is locked to avoid a lockout. */
  currentUserId?: string
  onRoleChange: (user: AdminUser, role: UserRole) => void
}

export interface AdminUsersManagerProps {
  initialUsers?: AdminUser[]
  /** Signed-in admin, so the manager can lock their own row. */
  currentUserId?: string
}

// ─── Toasts ───────────────────────────────────────────────────────────────────

export interface ToastItem extends NotificationMessage {
  id: number
}

export interface ToastContextValue {
  /** Show a transient notification in the bottom-right corner. */
  toast: (notification: NotificationMessage) => void
}

export interface ToastProviderProps {
  children: React.ReactNode
}
