import { NextResponse } from "next/server";
import {
  getExpenses,
  getExpenseById,
  createExpense,
} from "@/db/queries/expenses";
import { getCategoryById } from "@/db/queries/categories";
import { NewExpense } from "@/db/schema";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const categoryIdParam = searchParams.get("categoryId");
    const categoryId = categoryIdParam ? Number(categoryIdParam) : undefined;
    const result = await getExpenses({ startDate, endDate, categoryId });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/expenses failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch expenses" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const data: NewExpense = await request.json();
    if (data.note.trim().length < 1) {
      return NextResponse.json({ error: "Note is required" }, { status: 400 });
    }

    const categoryExist = await getCategoryById(data.categoryId);
    if (!categoryExist) {
      return NextResponse.json(
        { error: "Category does not exist" },
        { status: 400 },
      );
    }

    const expense = await createExpense(data);

    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    console.error("POST /api/expenses failed:", error);
    return NextResponse.json(
      { error: "Failed to create expense" },
      { status: 500 },
    );
  }
}
