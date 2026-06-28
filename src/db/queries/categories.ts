import { db } from "@/db";
import { categories, expenses } from "@/db/schema";
import type { NewCategory } from "@/db/schema";
import { and, eq, gte, lte, sql } from "drizzle-orm";

export async function findAllCategories() {
  return await db.select().from(categories);
}

export async function getCategoryById(id: number) {
  const [category] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id));
  return category;
}

export async function getCategoryByName(name: string) {
  const [category] = await db
    .select()
    .from(categories)
    .where(sql`LOWER(${categories.name}) = LOWER(${name})`);
  return category;
}

export async function getCategoriesWithTotals(
  startDate: string,
  endDate: string,
) {
  const result = await db
    .select({
      id: categories.id,
      name: categories.name,
      color: categories.color,
      icon: categories.icon,
      createdAt: categories.createdAt,
      updatedAt: categories.updatedAt,
      total: sql<number>`COALESCE(SUM(${expenses.amount}), 0)`.as("total"),
    })
    .from(categories)
    .leftJoin(
      expenses,
      and(
        eq(expenses.categoryId, categories.id),
        gte(expenses.date, startDate),
        lte(expenses.date, endDate),
      ),
    )
    .groupBy(
      categories.id,
      categories.name,
      categories.color,
      categories.icon,
      categories.createdAt,
      categories.updatedAt,
    )
    .orderBy(categories.name);

  return result.map((row) => ({ ...row, total: Number(row.total) }));
}

export async function createCategory(data: NewCategory) {
  const [category] = await db
    .insert(categories)
    .values({
      name: data.name.trim(),
      color: data.color,
      icon: data.icon,
    })
    .returning();

  return category;
}

export async function updateCategory(id: number, data: Partial<NewCategory>) {
  const [updated] = await db
    .update(categories)
    .set(data)
    .where(eq(categories.id, id))
    .returning();

  return updated;
}

export async function deleteCategory(id: number) {
  await db.delete(categories).where(eq(categories.id, id));
}
