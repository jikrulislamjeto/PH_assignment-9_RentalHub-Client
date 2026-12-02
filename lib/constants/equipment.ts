/**
 * Shared equipment constants used by the add form, the filter bar and the
 * status badges. Keeping them here prevents the option lists from drifting.
 */

export const EQUIPMENT_CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
  "Cleaning Equipment",
  "Material Handling",
  "Power Equipment",
] as const

export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"] as const

export const EQUIPMENT_CONDITIONS = [
  { label: "Brand New", value: "New" },
  { label: "Excellent", value: "Excellent" },
  { label: "Good", value: "Good" },
  { label: "Fair", value: "Fair" },
] as const

export const EQUIPMENT_STATUSES = ["Pending", "Approved", "Rejected"] as const

/** Sentinel used by the "All ..." filter options. */
export const FILTER_ALL = "ALL"

export const EQUIPMENT_CATEGORY_OPTIONS = EQUIPMENT_CATEGORIES.map((category) => ({
  label: category,
  value: category,
}))

export const RENTAL_TYPE_OPTIONS = RENTAL_TYPES.map((type) => ({
  label: type,
  value: type,
}))

/** Availability filter options for the public browse page. */
export const EQUIPMENT_AVAILABILITY_OPTIONS = [
  { label: "Available", value: "available" },
  { label: "Unavailable", value: "unavailable" },
] as const

/** Sort options required on the All Equipment page. */
export const EQUIPMENT_SORT_OPTIONS = [
  { label: "Recently Added", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
] as const
