import { getDb } from '@/db/db';

export async function getCategories() {
  const db = getDb();
  return db.categories.orderBy('name').toArray();
}

export async function getCategoryById(id) {
  const db = getDb();
  return db.categories.get(id);
}

export async function addCategory(data) {
  const db = getDb();
  const now = new Date().toISOString();
  return db.categories.add({ ...data, createdAt: now });
}

export async function updateCategory(id, data) {
  const db = getDb();
  return db.categories.update(id, data);
}

export async function deleteCategory(id) {
  const db = getDb();
  return db.categories.delete(id);
}

export async function getCategoriesWithTotals(startDate, endDate) {
  const { getExpenses } = await import('./expenseService');
  const [categories, expenses] = await Promise.all([
    getCategories(),
    getExpenses({ startDate, endDate }),
  ]);

  const totals = {};
  for (const e of expenses) {
    totals[e.categoryId] = (totals[e.categoryId] || 0) + e.amount;
  }

  return categories.map(cat => ({
    ...cat,
    total: totals[cat.id] || 0,
  }));
}
