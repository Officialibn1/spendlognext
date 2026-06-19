import { db } from "@/db";
import { categories } from "@/db/schema";
import type { NewCategory } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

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
