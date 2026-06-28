import { NextResponse } from "next/server";
import {
  updateExpense,
  getExpenseById,
  deleteExpense,
} from "@/db/queries/expenses";
import { APIParams } from "@/types";
import { NewExpense } from "@/db/schema";
import { getCategoryById } from "@/db/queries/categories";

export async function PATCH(request: Request, { params }: APIParams) {
  try {
    const id = Number(params.id);
    const data: Partial<NewExpense> = await request.json();
    const exist = await getExpenseById(id);
    if (!exist) {
      console.log("ERROR FIRED AT EXPENSE DOES NOT EXIST");

      return NextResponse.json(
        { error: "Expense does not exist" },
        { status: 404 },
      );
    }

    if (data.categoryId) {
      const exist = await getCategoryById(data.categoryId);
      if (!exist) {
        console.log("ERROR FIRED AT CATEGORY DOES NOT EXIST");

        return NextResponse.json(
          { error: "Category does not exist" },
          { status: 404 },
        );
      }
    }

    const editedExpense = await updateExpense(id, data);

    return NextResponse.json(editedExpense);
  } catch (error) {
    console.error("PATCH /api/expenses/[id]", error);
    return NextResponse.json(
      { error: "Error updating expense" },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, { params }: APIParams) {
  try {
    const id = Number(params.id);
    const exist = await getExpenseById(id);
    if (!exist) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    await deleteExpense(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/expenses/[id]", error);
    return NextResponse.json(
      { error: "Error deleting expense" },
      { status: 500 },
    );
  }
}
