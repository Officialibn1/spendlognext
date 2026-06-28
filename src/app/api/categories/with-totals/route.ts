import { NextResponse } from "next/server";
import { getCategoriesWithTotals } from "@/db/queries/categories";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: "startDate and endDate are required" },
        { status: 400 },
      );
    }

    const result = await getCategoriesWithTotals(startDate, endDate);
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/categories/with-totals failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories with totals" },
      { status: 500 },
    );
  }
}
