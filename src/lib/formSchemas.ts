import { z } from "zod";

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name must be 50 characters or less"),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a valid hex code"),
  icon: z.string().min(3, "Icon is required"),
});

export const expenseFormSchema = z.object({
  amount: z.coerce
    .number<number>({ error: "Amount must be a number" })
    .positive("Amount must be greater than 0"),
  categoryId: z.coerce
    .number<number>({ error: "Please select a category" })
    .int()
    .positive("Please select a category"),
  date: z
    .string()
    .min(1, "Date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  note: z.string().trim().max(150, "Note must be 200 characters or less"),
});

export type ExpenseFormSchema = z.infer<typeof expenseFormSchema>;
export type CategoryFormSchema = z.infer<typeof categoryFormSchema>;
