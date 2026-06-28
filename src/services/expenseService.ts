import type { Expense } from "@/db/schema";
import { ExpenseFormSchema } from "@/lib/formSchemas";
import { parseErrorMessage } from "@/lib/utils";

interface ExpenseFilters {
  startDate: string;
  endDate: string;
  categoryId?: number;
}

export async function getExpenses(filters: ExpenseFilters): Promise<Expense[]> {
  const params = new URLSearchParams({
    startDate: filters.startDate,
    endDate: filters.endDate,
  });
  if (filters.categoryId) {
    params.set("categoryId", String(filters.categoryId));
  }
  const res = await fetch(`/api/expenses?${params.toString()}`);
  if (!res.ok)
    throw new Error(await parseErrorMessage(res, "Failed to fetch expenses"));
  return res.json();
}

export async function getExpenseById(id: number): Promise<Expense> {
  const res = await fetch(`/api/expenses/${id}`);
  if (!res.ok)
    throw new Error(await parseErrorMessage(res, "Failed to fetch expense"));
  return res.json();
}

export async function addExpense(data: ExpenseFormSchema): Promise<Expense> {
  const res = await fetch("/api/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw new Error(await parseErrorMessage(res, "Failed to create expense"));
  return res.json();
}

export async function updateExpense(
  id: number,
  data: Partial<ExpenseFormSchema>,
): Promise<Expense> {
  const res = await fetch(`/api/expenses/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok)
    throw new Error(await parseErrorMessage(res, "Failed to update expense"));
  return res.json();
}

export async function deleteExpense(id: number): Promise<void> {
  const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
  if (!res.ok)
    throw new Error(await parseErrorMessage(res, "Failed to delete expense"));
}
