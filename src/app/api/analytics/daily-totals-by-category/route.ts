import { NextResponse } from "next/server";
import { getDailyTotalsByCategory } from "@/db/queries/analytics";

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

    const result = await getDailyTotalsByCategory(startDate, endDate);
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/analytics/daily-totals-by-category failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch daily totals by category" },
      { status: 500 },
    );
  }
}
