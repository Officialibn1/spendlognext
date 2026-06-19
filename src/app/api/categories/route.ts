import { NextResponse } from "next/server";
import { NewCategory } from "@/db/schema";
import {
  createCategory,
  findAllCategories,
  getCategoryByName,
} from "@/db/queries/categories";

export async function GET() {
  try {
    const all = await findAllCategories();
    return NextResponse.json(all);
  } catch (error) {
    console.error("GET /api/categories failed:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch categories",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: NewCategory = await request.json();
    if (!body.name || body.name.trim().length < 1) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const existing = await getCategoryByName(body.name.trim());
    if (existing) {
      return NextResponse.json(
        {
          error: "Category already exists",
        },
        {
          status: 400,
        },
      );
    }
    const created = await createCategory(body);

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories failed:", error);
    return NextResponse.json(
      {
        error: "Failed to create category",
      },
      {
        status: 500,
      },
    );
  }
}
