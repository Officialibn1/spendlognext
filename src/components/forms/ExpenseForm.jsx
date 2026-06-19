"use client";
import { useState, useEffect, useRef } from "react";
import Sheet from "@/components/ui/Sheet";
import { useCategories } from "@/utils/hooks/useCategories";
import { useToast } from "@/utils/hooks/useToast";
import { useSettings } from "@/context/SettingsContext";
import { todayISO } from "@/utils/dateHelpers";
import * as Icons from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

const ICON_MAP = {
  UtensilsCrossed: Icons.UtensilsCrossed,
  Car: Icons.Car,
  ShoppingBag: Icons.ShoppingBag,
  Zap: Icons.Zap,
  Heart: Icons.Heart,
  Tv: Icons.Tv,
  Coffee: Icons.Coffee,
  Plane: Icons.Plane,
  Home: Icons.Home,
  Gamepad2: Icons.Gamepad2,
  BookOpen: Icons.BookOpen,
  Dumbbell: Icons.Dumbbell,
};

function CategoryIcon({ name, size = 16 }) {
  const Comp = ICON_MAP[name] || Icons.Tag;
  return <Comp size={size} />;
}

const EMPTY = { amount: "", categoryId: "", date: todayISO(), note: "" };

export default function ExpenseForm({ isOpen, onClose, expense, onSaved }) {
  const {
    categories,
    loading: catsLoading,
    add: addExpenseFn,
  } = useCategories();
  const { success, error } = useToast();
  const { currency } = useSettings();
  const amountRef = useRef(null);

  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [lastCategoryId, setLastCategoryId] = useState(null);

  const isEdit = Boolean(expense);

  useEffect(() => {
    if (isOpen) {
      if (expense) {
        setForm({
          amount: String(expense.amount),
          categoryId: String(expense.categoryId),
          date: expense.date,
          note: expense.note || "",
        });
      } else {
        setForm((prev) => ({
          ...EMPTY,
          categoryId:
            lastCategoryId ||
            (categories[0]?.id ? String(categories[0].id) : ""),
          date: todayISO(),
        }));
      }
      setTimeout(() => amountRef.current?.focus(), 100);
    }
  }, [isOpen, expense, categories, lastCategoryId]);

  useEffect(() => {
    if (!isEdit && categories.length > 0 && !form.categoryId) {
      setForm((prev) => ({
        ...prev,
        categoryId: String(categories[0].id),
      }));
    }
  }, [categories, isEdit, form.categoryId]);

  async function handleSubmit(e) {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) return error("Please enter a valid amount");
    if (!form.categoryId) return error("Please select a category");

    setSaving(true);
    try {
      const { addExpense, updateExpense } =
        await import("@/services/expenseService");
      const payload = {
        amount,
        categoryId: Number(form.categoryId),
        date: form.date,
        note: form.note.trim(),
      };
      if (isEdit) {
        await updateExpense(expense.id, payload);
        success("Expense updated");
      } else {
        await addExpense(payload);
        setLastCategoryId(form.categoryId);
        success("Expense saved");
        setForm((prev) => ({
          ...EMPTY,
          categoryId: prev.categoryId,
          date: todayISO(),
        }));
        setTimeout(() => amountRef.current?.focus(), 50);
      }
      onSaved?.();
      if (isEdit) onClose();
    } catch (e) {
      error("Failed to save expense");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Expense" : "Add Expense"}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xl">
              {currency || "₦"}
            </span>
            <input
              ref={amountRef}
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, amount: e.target.value }))
              }
              placeholder="0.00"
              className="w-full bg-[#0F172A] border border-slate-600 rounded-xl
                pl-10 pr-4 py-4 text-2xl font-bold text-slate-50
                placeholder-slate-600 focus:outline-none focus:border-emerald-500
                focus:ring-1 focus:ring-emerald-500 transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Category
          </label>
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
              className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
              role="group"
              aria-label="Select category"
            >
              {categories.map((cat) => {
                const isSelected = String(form.categoryId) === String(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        categoryId: String(cat.id),
                      }))
                    }
                    aria-pressed={isSelected}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full
                      text-xs font-medium whitespace-nowrap shrink-0 transition-all border
                      ${
                        isSelected
                          ? "text-white border-transparent scale-105"
                          : "border-slate-600 text-slate-300 hover:border-slate-500"
                      }`}
                    style={isSelected ? { backgroundColor: cat.color } : {}}
                  >
                    <span style={{ color: isSelected ? "white" : cat.color }}>
                      <CategoryIcon name={cat.icon} size={13} />
                    </span>
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid xs:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="expense-date"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={form.date}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, date: e.target.value }))
              }
              className="w-full bg-[#0F172A] border border-slate-600 rounded-xl
                px-3 py-2.5 text-sm text-slate-200
                focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <div>
            <label
              htmlFor="expense-note"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Note (optional)
            </label>
            <Input
              id="expense-note"
              type="text"
              value={form.note}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, note: e.target.value }))
              }
              placeholder="What was it?"
              // className="w-full bg-[#0F172A] border border-slate-600 rounded-xl
              //   px-3 py-2.5 text-sm text-slate-200 placeholder-slate-600
              //   focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400
            active:bg-emerald-600 text-white font-semibold text-sm
            transition-colors disabled:opacity-60 disabled:cursor-not-allowed
            focus-visible:outline-white focus-visible:outline-2"
        >
          {saving ? "Saving…" : isEdit ? "Save Changes" : "Save Expense"}
        </Button>
      </form>
    </Sheet>
  );
}
