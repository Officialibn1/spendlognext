import { getDb } from "@/db/db";

export async function addExpense(data) {
  const db = getDb();
  const now = new Date().toISOString();
  return db.expenses.add({ ...data, createdAt: now });
}

export async function getExpenses(filters = {}) {
  const db = getDb();
  let collection = db.expenses.orderBy("date").reverse();
  const all = await collection.toArray();
  let results = all;

  if (filters.startDate) {
    results = results.filter((e) => e.date >= filters.startDate);
  }
  if (filters.endDate) {
    results = results.filter((e) => e.date <= filters.endDate);
  }
  if (filters.categoryId) {
    results = results.filter((e) => e.categoryId === filters.categoryId);
  }
  return results;
}

export async function getExpenseById(id) {
  const db = getDb();
  return db.expenses.get(id);
}

export async function deleteExpense(id) {
  const db = getDb();
  return db.expenses.delete(id);
}

export async function updateExpense(id, data) {
  const db = getDb();
  return db.expenses.update(id, data);
}

export async function getDailyTotals(startDate, endDate) {
  const expenses = await getExpenses({ startDate, endDate });
  const map = {};
  for (const e of expenses) {
    const day = e.date.slice(0, 10);
    map[day] = (map[day] || 0) + e.amount;
  }
  return Object.entries(map)
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function getCategoryTotals(startDate, endDate) {
  const expenses = await getExpenses({ startDate, endDate });
  const map = {};
  for (const e of expenses) {
    map[e.categoryId] = (map[e.categoryId] || 0) + e.amount;
  }
  return Object.entries(map).map(([categoryId, total]) => ({
    categoryId: Number(categoryId),
    total,
  }));
}

export async function getDailyTotalsByCategory(startDate, endDate) {
  const expenses = await getExpenses({ startDate, endDate });
  const map = {};
  for (const e of expenses) {
    const day = e.date.slice(0, 10);
    if (!map[day]) map[day] = {};
    map[day][e.categoryId] = (map[day][e.categoryId] || 0) + e.amount;
  }
  return map;
}

export async function getMonthlyTotal(year, month) {
  const pad = String(month).padStart(2, "0");
  const startDate = `${year}-${pad}-01`;
  const endDate = `${year}-${pad}-31`;
  const expenses = await getExpenses({ startDate, endDate });
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export async function getWeeklyTotal(startDate, endDate) {
  const expenses = await getExpenses({ startDate, endDate });
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}
