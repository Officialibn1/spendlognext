import { db } from "@/db";
import { expenses } from "@/db/schema";
import type { NewExpense } from "@/db/schema";
import { ExpensesFilter } from "@/types";
import { and, eq, gte, lte, sql } from "drizzle-orm";

export async function getExpenses(filters: ExpensesFilter) {
  const conditions = [
    gte(expenses.date, filters.startDate),
    lte(expenses.date, filters.endDate),
  ];

  if (filters.categoryId !== undefined) {
    conditions.push(eq(expenses.categoryId, filters.categoryId));
  }

  return await db
    .select({
      id: expenses.id,
      amount: sql<number>`${expenses.amount}::float8`.as("amount"),
      note: expenses.note,
      categoryId: expenses.categoryId,
      date: expenses.date,
      createdAt: expenses.createdAt,
      updatedAt: expenses.updatedAt,
    })
    .from(expenses)
    .where(and(...conditions))
    .orderBy(expenses.date);
}

export async function getExpenseById(id: number) {
  const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
  return expense;
}

export async function createExpense(data: NewExpense) {
  const [expense] = await db
    .insert(expenses)
    .values({
      date: data.date,
      amount: data.amount,
      note: data.note,
      categoryId: data.categoryId,
    })
    .returning();
  return expense;
}

export async function updateExpense(id: number, data: Partial<NewExpense>) {
  const [expense] = await db
    .update(expenses)
    .set(data)
    .where(eq(expenses.id, id))
    .returning();
  return expense;
}

export async function deleteExpense(id: number) {
  await db.delete(expenses).where(eq(expenses.id, id));
}
