import { db } from "@/db";
import { expenses } from "@/db/schema";
import { and, gte, lte, sql } from "drizzle-orm";
import { lastDayOfMonth } from "date-fns";

export async function getDailyTotals(startDate: string, endDate: string) {
  const result = await db
    .select({
      date: expenses.date,
      total: sql<number>`COALESCE(SUM(${expenses.amount}), 0)::float8`.as(
        "total",
      ),
    })
    .from(expenses)
    .where(and(gte(expenses.date, startDate), lte(expenses.date, endDate)))
    .groupBy(expenses.date)
    .orderBy(expenses.date);

  return result;
}

export async function getCategoriesTotals(startDate: string, endDate: string) {
  const result = await db
    .select({
      categoryId: expenses.categoryId,
      total: sql<number>`SUM(${expenses.amount})::float8`.as("total"),
    })
    .from(expenses)
    .where(and(gte(expenses.date, startDate), lte(expenses.date, endDate)))
    .groupBy(expenses.categoryId);

  return result;
}

export async function getDailyTotalsByCategory(
  startDate: string,
  endDate: string,
) {
  const result = await db
    .select({
      date: expenses.date,
      categoryId: expenses.categoryId,
      total: sql<number>`SUM(${expenses.amount})::float8`.as("total"),
    })
    .from(expenses)
    .where(and(gte(expenses.date, startDate), lte(expenses.date, endDate)))
    .groupBy(expenses.date, expenses.categoryId)
    .orderBy(expenses.date);

  const map: Record<string, Record<number, number>> = {};

  for (const row of result) {
    if (!map[row.date]) map[row.date] = {};
    map[row.date][row.categoryId] = Number(row.total);
  }

  return map;
}

export async function getTotalForRange(startDate: string, endDate: string) {
  const [result] = await db
    .select({
      total: sql<number>`COALESCE(SUM(${expenses.amount}), 0)::float8`.as(
        "total",
      ),
    })
    .from(expenses)
    .where(and(gte(expenses.date, startDate), lte(expenses.date, endDate)));

  return Number(result.total);
}

export async function getMonthlyTotal(year: number, month: number) {
  const pad = String(month).padStart(2, "0");
  const startDate = `${year}-${pad}-01`;
  const lastDay = lastDayOfMonth(new Date(year, month - 1)).getDate();
  const endDate = `${year}-${pad}-${String(lastDay).padStart(2, "0")}`;

  return getTotalForRange(startDate, endDate);
}
