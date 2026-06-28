import { NextResponse } from "next/server";
import { getCategoriesTotals } from "@/db/queries/analytics";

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

    const result = await getCategoriesTotals(startDate, endDate);
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/analytics/category-totals failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch category totals" },
      { status: 500 },
    );
  }
}
