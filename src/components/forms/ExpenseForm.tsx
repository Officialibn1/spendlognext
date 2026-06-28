"use client";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Icons from "lucide-react";
import Sheet from "@/components/ui/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { useGetCategories } from "@/utils/hooks/useCategories";
import { useToast } from "@/utils/hooks/useToast";
import { useSettings } from "@/context/SettingsContext";
import { todayISO } from "@/utils/dateHelpers";
import { expenseFormSchema, type ExpenseFormSchema } from "@/lib/formSchemas";
import type { Expense } from "@/db/schema";
import { useCreateExpense, useUpdateExpense } from "@/utils/hooks/useExpenses";
import { ICON_MAP } from "@/lib/utils";

function CategoryIcon({ name, size = 16 }: { name: string; size?: number }) {
  const Comp = ICON_MAP[name] || Icons.Tag;
  return <Comp size={size} />;
}

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  expense?: Expense | null;
}

export default function ExpenseForm({
  isOpen,
  onClose,
  expense,
}: ExpenseFormProps) {
  const { categories, loading: catsLoading } = useGetCategories();
  const { success, error } = useToast();
  const { currency } = useSettings();
  const noteRef = useRef<HTMLInputElement | null>(null);
  const isEdit = Boolean(expense);

  const form = useForm<ExpenseFormSchema>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      amount: 0,
      categoryId: undefined,
      date: todayISO(),
      note: "",
    },
  });

  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();

  useEffect(() => {
    if (!isOpen) return;

    if (expense) {
      form.reset({
        amount: Number(expense.amount),
        categoryId: expense.categoryId,
        date: expense.date,
        note: expense.note || "",
      });
    } else {
      const lastUsed = form.getValues("categoryId");
      form.reset({
        amount: 0,
        categoryId: lastUsed || categories[0]?.id || undefined,
        date: form.getValues("date") || todayISO(),
        note: "",
      });
    }
    setTimeout(() => noteRef.current?.focus(), 100);
  }, [isOpen, expense, categories]);

  async function onSubmit(values: ExpenseFormSchema) {
    try {
      if (isEdit && expense) {
        await updateExpense.mutateAsync({ id: expense.id, data: values });
        success("Expense updated");
        onClose();
      } else {
        await createExpense.mutateAsync(values);
        success("Expense saved");
        form.reset({
          amount: 0,
          categoryId: values.categoryId,
          date: values.date || todayISO(),
          note: "",
        });
        setTimeout(() => noteRef.current?.focus(), 50);
      }
    } catch (err) {
      error(err instanceof Error ? err.message : "Failed to save expense");
    }
  }

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Expense" : "Add Expense"}
    >
      <form id="expense-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="note"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="expense-note">Note </FieldLabel>
                <Input
                  {...field}
                  ref={noteRef}
                  disabled={form.formState.isSubmitting}
                  id="expense-note"
                  placeholder="What was it?"
                  className="pr-4 py-4 text-2xl"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="amount"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="expense-amount">Amount</FieldLabel>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xl">
                    {currency || "₦"}
                  </span>
                  <Input
                    {...field}
                    id="expense-amount"
                    disabled={form.formState.isSubmitting}
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    aria-invalid={fieldState.invalid}
                    className="pl-10 pr-4 py-4 text-2xl font-bold"
                  />
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="categoryId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="expense-category">Category</FieldLabel>
                {catsLoading ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="h-9 w-24 bg-slate-700 rounded-full animate-pulse shrink-0"
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    id="expense-category"
                    className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
                    role="group"
                    aria-label="Select category"
                  >
                    {categories.map((cat) => {
                      const isSelected = field.value === cat.id;
                      return (
                        <button
                          disabled={form.formState.isSubmitting}
                          key={cat.id}
                          type="button"
                          onClick={() => field.onChange(cat.id)}
                          aria-pressed={isSelected}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-full
                            text-xs font-medium whitespace-nowrap shrink-0 transition-all border
                            ${isSelected ? "text-white border-transparent scale-105" : "border-slate-600 text-slate-300 hover:border-slate-500"}`}
                          style={
                            isSelected ? { backgroundColor: cat.color } : {}
                          }
                        >
                          <span
                            style={{ color: isSelected ? "white" : cat.color }}
                          >
                            <CategoryIcon name={cat.icon} size={13} />
                          </span>
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                )}
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="date"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="expense-date">Date</FieldLabel>
                <Input
                  {...field}
                  id="expense-date"
                  disabled={form.formState.isSubmitting}
                  type="date"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </form>

      <Button
        type="submit"
        form="expense-form"
        disabled={form.formState.isSubmitting}
        className="w-full py-3.5 mt-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {form.formState.isSubmitting
          ? "Saving…"
          : isEdit
            ? "Save Changes"
            : "Save Expense"}
      </Button>
    </Sheet>
  );
}
