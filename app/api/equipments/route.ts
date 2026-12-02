import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { getDatabase } from "@/lib/mongodb"
import { parseEquipmentFilters } from "@/lib/equipment-query"
import {
  EQUIPMENT_COLLECTIONS,
  findEquipments,
} from "@/lib/server/equipment-repository"

export async function GET(request: Request) {
  try {
    const filters = parseEquipmentFilters(new URL(request.url).searchParams)
    const db = await getDatabase()
    const list = await findEquipments(db, filters)

    // Serialize BSON values (ObjectId, Date, ...) so the client always gets
    // plain, JSON-safe strings.
    const serialized = list.map((doc) => ({
      ...doc,
      _id: doc._id != null ? String(doc._id) : undefined,
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : doc.createdAt,
    }))

    return NextResponse.json(serialized)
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

    if (!body.name || !body.category || !body.price || !body.location) {
      return NextResponse.json(
        { message: "Missing required fields: name, category, price, location" },
        { status: 400 }
      )
    }

    const equipment = {
      ...body,
      price: Number(body.price),
      quantity: Number(body.quantity) || 1,
      status: body.status || "Pending",
      createdAt: body.createdAt || new Date().toISOString(),
    }

    const db = await getDatabase()
    const result = await db.collection("equipments").insertOne(equipment)

    return NextResponse.json(
      {
        success: true,
        insertedId: result.insertedId,
        data: equipment,
      },
      { status: 201 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("POST /api/equipments error:", message)
    return NextResponse.json(
      { message: "Failed to create equipment", error: message },
      { status: 500 }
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

    const db = await getDatabase()

    // Try matching the MongoDB ObjectId first, then a plain string `id` field.
    const filters: Record<string, unknown>[] = []
    if (ObjectId.isValid(id)) filters.push({ _id: new ObjectId(id) })
    filters.push({ id })

    for (const name of EQUIPMENT_COLLECTIONS) {
      for (const filter of filters) {
        const result = await db.collection(name).deleteOne(filter)
        if (result.deletedCount > 0) {
          return NextResponse.json({ success: true, deletedId: id })
        }
      }
    }

    return NextResponse.json(
      { message: "Equipment not found" },
      { status: 404 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error"
    console.error("DELETE /api/equipments error:", message)
    return NextResponse.json(
      { message: "Failed to delete equipment", error: message },
      { status: 500 }
    )
  }
}
