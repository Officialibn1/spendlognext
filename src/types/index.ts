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

export interface ExpensesFilter extends DateRangeFilter {
  categoryId?: number;
}

export type APIParams = { params: { id: string } };
