import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDatabase();
    const equipments = await db
      .collection("equipments")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(equipments);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("GET /api/equipments error:", message);
    return NextResponse.json(
      { message: "Failed to fetch equipments", error: message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name || !body.category || !body.price || !body.location) {
      return NextResponse.json(
        { message: "Missing required fields: name, category, price, location" },
        { status: 400 }
      );
    }

    const equipment = {
      ...body,
      price: Number(body.price),
      quantity: Number(body.quantity) || 1,
      status: body.status || "Pending",
      createdAt: body.createdAt || new Date().toISOString(),
    };

    const db = await getDatabase();
    const result = await db.collection("equipments").insertOne(equipment);

    return NextResponse.json(
      {
        success: true,
        insertedId: result.insertedId,
        data: equipment,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("POST /api/equipments error:", message);
    return NextResponse.json(
      { message: "Failed to create equipment", error: message },
      { status: 500 }
    );
  }
}
