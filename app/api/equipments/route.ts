import { NextResponse } from "next/server"

import { RentalHubApiError, requestJson } from "@/lib/api/rentalhub"
import { equipmentFiltersToQuery, parseEquipmentFilters } from "@/lib/equipment-query"

/**
 * Same-origin proxy for the RentalHub Express API. The client normally talks
 * to the API directly, but keeping this route means `/api/equipments` never
 * writes to MongoDB on its own.
 */
export async function GET(request: Request) {
  try {
    const filters = parseEquipmentFilters(new URL(request.url).searchParams)
    const data = await requestJson(
      `/equipments${equipmentFiltersToQuery(filters)}`
    )

    return NextResponse.json(data)
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("GET /api/equipments error:", message)
    return NextResponse.json(
      { message: "Failed to fetch equipments", error: message },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = await requestJson("/equipments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })

    return NextResponse.json(result, { status: 201 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("POST /api/equipments error:", message)
    return NextResponse.json(
      { message: "Failed to create equipment", error: message },
      {
        status: error instanceof RentalHubApiError ? error.status : 500,
      }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id")

    if (!id) {
      return NextResponse.json(
        { message: "Missing equipment id" },
        { status: 400 }
      )
    }

    const result = await requestJson(
      `/equipments/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    )

    return NextResponse.json(result)
  } catch (error: unknown) {
    const status =
      error instanceof RentalHubApiError ? error.status : 500
    const message = error instanceof Error ? error.message : "Unknown error"

    console.error("DELETE /api/equipments error:", message)
    return NextResponse.json(
      { message: "Failed to delete equipment", error: message },
      { status }
    )
  }
}
