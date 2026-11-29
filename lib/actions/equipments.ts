export interface EquipmentPayload {
  name: string
  category: string
  description: string
  price: number | string
  rentalType: string
  quantity: number | string
  brand: string
  model: string
  condition: string
  location: string
  imageUrls: string
  terms: string
  status?: string
  owner?: {
    id: string
    name: string
    email: string
    image: string
  }
  createdAt?: string
  [key: string]: unknown
}

const EQUIPMENTS_PATH = "/equipments"

/**
 * Ordered list of API bases to try.
 * 1. `NEXT_PUBLIC_API_BASE_URL` (external Express/API server), if configured.
 * 2. Same-origin Next.js Route Handler (`/api/equipments`).
 */
const getApiBases = (): string[] => {
  const bases: string[] = []
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim()

  if (configured) {
    const normalized = configured
      .replace(/^https:\/\/localhost/, "http://localhost")
      .replace(/\/+$/, "")

    if (normalized) bases.push(normalized)
  }

  // Empty string = same origin. The Next.js API lives under /api.
  bases.push("")

  return bases
}

const buildUrl = (base: string, query = "") => {
  const path = base ? `${base}${EQUIPMENTS_PATH}` : `/api${EQUIPMENTS_PATH}`
  return query ? `${path}?${query}` : path
}

async function requestEquipments(init?: RequestInit, query = ""): Promise<unknown> {
  const failures: string[] = []

  for (const base of getApiBases()) {
    const url = buildUrl(base, query)

    try {
      const res = await fetch(url, init)

      if (res.ok) {
        return await res.json()
      }

      const body = await res.json().catch(() => null)
      failures.push(`${url} -> ${res.status}${body?.message ? ` (${body.message})` : ""}`)
    } catch (err) {
      failures.push(`${url} -> ${err instanceof Error ? err.message : "network error"}`)
    }
  }

  throw new Error(`Equipment API request failed. ${failures.join("; ")}`)
}

export const createEquipment = async (data: EquipmentPayload) => {
  return requestEquipments({
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(data),
  })
}

export const getEquipments = async () => {
  return requestEquipments({ cache: "no-store" })
}

export const deleteEquipment = async (id: string) => {
  return requestEquipments({ method: "DELETE" }, `id=${encodeURIComponent(id)}`)
}
