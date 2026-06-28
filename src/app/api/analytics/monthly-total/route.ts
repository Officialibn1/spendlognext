import { NextResponse } from "next/server";
import { getMonthlyTotal } from "@/db/queries/analytics";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const year = Number(searchParams.get("year"));
    const month = Number(searchParams.get("month"));

    if (!year || !month) {
      return NextResponse.json(
        { error: "year and month are required" },
        { status: 400 },
      );
    }

    const result = await getMonthlyTotal(year, month);
    return NextResponse.json({ total: result });
  } catch (error) {
    console.error("GET /api/analytics/monthly-total failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch monthly total" },
      { status: 500 },
    );
  }
}
