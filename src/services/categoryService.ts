import type { Category } from "@/db/schema";
import { CategoryFormSchema } from "@/lib/formSchemas";
import { parseErrorMessage } from "@/lib/utils";

export async function getCategories(): Promise<Category[]> {
  const res = await fetch("/api/categories");
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to fetch categories"));
  }
  return res.json();
}

export async function getCategoryById(id: number): Promise<Category> {
  const res = await fetch(`/api/categories/${id}`);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to fetch category"));
  }
  return res.json();
}

export async function addCategory(data: CategoryFormSchema): Promise<Category> {
  const res = await fetch("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to create category"));
  }
  return res.json();
}

export async function updateCategory(
  id: number,
  data: Partial<CategoryFormSchema>,
): Promise<Category> {
  const res = await fetch(`/api/categories/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update category"));
  }
  return res.json();
}

export async function deleteCategory(id: number): Promise<void> {
  const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to delete category"));
  }
}

export async function getCategoriesWithTotals(
  startDate: string,
  endDate: string,
) {
  const res = await fetch(
    `/api/categories/with-totals?startDate=${startDate}&endDate=${endDate}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, "Failed to fetch categories with totals"),
    );
  }
  return res.json();
}
