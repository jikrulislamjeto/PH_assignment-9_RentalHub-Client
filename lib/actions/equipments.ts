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

const getBaseUrl = () => {
  let url = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";
  if (url.startsWith("https://localhost")) {
    url = url.replace("https://localhost", "http://localhost");
  }
  return url.replace(/\/$/, "");
};

export const createEquipment = async (data: EquipmentPayload) => {
  const baseUrl = getBaseUrl();

  // 1. Try Express backend server first
  try {
    const res = await fetch(`${baseUrl}/equipments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Express server unavailable, falling back to Next.js API route:", err);
  }

  // 2. Fallback to Next.js API route (saving directly to MongoDB)
  const localRes = await fetch("/api/equipments", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!localRes.ok) {
    const errorBody = await localRes.json().catch(() => ({}));
    throw new Error(errorBody.message || "Failed to save equipment");
  }

  return await localRes.json();
};

export const getEquipments = async () => {
  const baseUrl = getBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/equipments`, { cache: "no-store" });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn("Express server GET failed, falling back to Next.js API route:", err);
  }

  const localRes = await fetch("/api/equipments", { cache: "no-store" });
  if (localRes.ok) {
    return await localRes.json();
  }
  return [];
};
