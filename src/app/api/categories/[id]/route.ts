import { NextResponse } from "next/server";
import {
  updateCategory,
  deleteCategory,
  getCategoryById,
  getCategoryByName,
} from "@/db/queries/categories";
import { NewCategory } from "@/db/schema";

type APIParams = { params: { id: string } };

export async function PATCH(request: Request, { params }: APIParams) {
  try {
    const id = Number(params.id);
    const exist = await getCategoryById(id);
    if (!exist)
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );

    const body: Partial<NewCategory> = await request.json();
    if (body.name && body.name.trim().length > 0) {
      const nameExist = await getCategoryByName(body.name.trim());
      if (nameExist && nameExist.id !== exist.id) {
        return NextResponse.json(
          { error: "Category name already exists" },
          { status: 400 },
        );
      }
    }
    const updatedCategory = await updateCategory(id, body);

    return NextResponse.json(updatedCategory);
  } catch (error) {
    console.error(`PATCH /api/cateogries/[id]`, error);
    return NextResponse.json(
      { error: "Error updating category" },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, { params }: APIParams) {
  try {
    const id = Number(params.id);
    const exist = await getCategoryById(id);
    if (!exist)
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );

    await deleteCategory(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`DELETE /api/categories/[id]`, error);
    return NextResponse.json(
      { error: "Error deleting category" },
      { status: 500 },
    );
  }
}
