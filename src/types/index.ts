// ─── Domain types ───────────────────────────────────────────────

export interface Category {
  id: number;
  name: string;
  color: string; // hex string e.g. "#10B981"
  icon: string; // lucide icon name e.g. "UtensilsCrossed"
  createdAt: string; // ISO date string
}

export interface Expense {
  id: number;
  amount: number;
  note: string;
  categoryId: number;
  date: string; // ISO date string "YYYY-MM-DD"
  createdAt: string; // ISO date string
}

// ─── Form / input types (no id or createdAt yet) ────────────────

export type NewExpense = Omit<Expense, "id" | "createdAt">;
export type NewCategory = Omit<Category, "id" | "createdAt">;
export type UpdateExpense = Partial<NewExpense>;
export type UpdateCategory = Partial<NewCategory>;

// ─── Aggregated / computed types ────────────────────────────────

export interface CategoryTotal {
  categoryId: number;
  total: number;
}

export interface DailyTotal {
  date: string; // "YYYY-MM-DD"
  total: number;
}

export interface DailyTotalByCategory {
  date: string;
  categoryId: number;
  total: number;
}

// ─── Chart data types ───────────────────────────────────────────

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export interface TrendPoint {
  date: string;
  label: string;
  total: number;
}

// ─── Settings ───────────────────────────────────────────────────

export interface AppSettings {
  currency: string;
}

// ─── Service filter types ────────────────────────────────────────

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
}
