/** Canonical public routes and redirect helpers used by links and forms. */

export const BROWSE_EQUIPMENTS_PATH = "/browse-equipments"

/** Payment / subscription page shown after the free booking allowance is used. */
export const PAYMENT_PATH = "/payment"

export const SIGN_IN_PATH = "/signin"

export const EQUIPMENT_DETAILS_PATH = (id: string) =>
  `/equipment/${encodeURIComponent(id)}`

/**
 * Only allows same-origin, absolute paths as redirect targets. Anything else
 * (external URLs, protocol-relative URLs, ...) falls back to `fallback`.
 */
export function getSafeRedirect(
  value?: string | string[] | null,
  fallback = "/"
): string {
  const target = Array.isArray(value) ? value[0] : value

  if (
    !target ||
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.includes("\\")
  ) {
    return fallback
  }

  return target
}

/** Appends a validated `redirect` query param to an auth route. */
export function withRedirect(path: string, redirectTo?: string | null): string {
  if (!redirectTo) return path

  const safe = getSafeRedirect(redirectTo, "")
  if (!safe || safe === "/") return path

  return `${path}?redirect=${encodeURIComponent(safe)}`
}
