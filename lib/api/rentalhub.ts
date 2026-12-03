const DEFAULT_API_BASE_URL = "http://localhost:5000"

/** Base URL of the RentalHub Express API. */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim()

  return (configured || DEFAULT_API_BASE_URL).replace(/\/+$/, "")
}

/** Builds an absolute URL for an API path (`/equipments`, `/bookings`, ...). */
export function getApiUrl(path: string): string {
  return `${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`
}

/** Error thrown when the API answers with a non-2xx status. */
export class RentalHubApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "RentalHubApiError"
    this.status = status
  }
}

/**
 * Fetches JSON from the RentalHub Express API and turns HTTP/network failures
 * into errors the UI can show to the user.
 */
export async function requestJson<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const url = getApiUrl(path)

  let response: Response

  try {
    response = await fetch(url, { cache: "no-store", ...init })
  } catch {
    throw new Error(
      `Could not reach the RentalHub API at ${url}. Make sure the rentalhub-server is running.`
    )
  }

  const payload = (await response.json().catch(() => null)) as
    | (T & { message?: string })
    | null

  if (!response.ok) {
    throw new RentalHubApiError(
      payload?.message ?? `RentalHub API request failed (${response.status}).`,
      response.status
    )
  }

  return payload as T
}
