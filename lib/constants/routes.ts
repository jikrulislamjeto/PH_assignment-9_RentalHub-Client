/** Canonical public routes used by links and filter forms. */

export const BROWSE_EQUIPMENTS_PATH = "/browse-equipments"

export const EQUIPMENT_DETAILS_PATH = (id: string) =>
  `/equipment/${encodeURIComponent(id)}`
