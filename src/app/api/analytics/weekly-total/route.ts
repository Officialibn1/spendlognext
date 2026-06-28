import { NextResponse } from "next/server";
import { getTotalForRange } from "@/db/queries/analytics";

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

    const result = await getTotalForRange(startDate, endDate);
    return NextResponse.json({ total: result });
  } catch (error) {
    console.error("GET /api/analytics/weekly-total failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch weekly total" },
      { status: 500 },
    );
  }
}
