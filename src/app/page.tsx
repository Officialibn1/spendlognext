"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronRight, TrendingUp, Receipt } from "lucide-react";
import AppHeader from "@/components/layout/AppHeader";
import DonutChart from "@/components/charts/DonutChart";
import AreaTrendChart from "@/components/charts/AreaTrendChart";
import SkeletonCard from "@/components/ui/SkeletonCard";
import EmptyState from "@/components/ui/EmptyState";
import ExpenseForm from "@/components/forms/ExpenseForm";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  currentMonthRange,
  last7DaysRange,
  toISODate,
} from "@/utils/dateHelpers";
import { format, subDays } from "date-fns";
import { useGetCategories } from "@/utils/hooks/useCategories";
import { useExpenses } from "@/utils/hooks/useExpenses";
import { useCategoryTotals, useDailyTotals } from "@/utils/hooks/useAnalytics";
import type { Expense } from "@/db/schema";

export default function HomePage() {
  const { currency } = useSettings();
  const [editExpense, setEditExpense] = useState<Expense | null>(null);

  const { startDate: ms, endDate: me } = currentMonthRange();
  const { startDate: ws, endDate: we } = last7DaysRange();

  const { categories: allCats, loading: catsLoading } = useGetCategories();
  const { expenses: monthExpenses, loading: monthLoading } = useExpenses(
    ms,
    me,
  );
  const { data: catTotals, isLoading: totalsLoading } = useCategoryTotals(
    ms,
    me,
  );
  const { data: dailyTotals, isLoading: dailyLoading } = useDailyTotals(ws, we);

  const loading = catsLoading || monthLoading || totalsLoading || dailyLoading;

  const catMap = Object.fromEntries(allCats.map((c) => [c.id, c]));

  const monthTotal = monthExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const txCount = monthExpenses.length;

  const weekTotal = monthExpenses
    .filter((e) => e.date >= ws && e.date <= we)
    .reduce((s, e) => s + Number(e.amount), 0);

  const donutData = (catTotals ?? [])
    .map((ct) => {
      const cat = catMap[ct.categoryId];
      if (!cat) return null;
      return { name: cat.name, value: ct.total, color: cat.color };
    })
    .filter(Boolean)
    .sort((a, b) => b!.value - a!.value);

  const dailyMap = Object.fromEntries(
    (dailyTotals ?? []).map((d) => [d.date, d.total]),
  );
  const trendData = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i);
    const iso = toISODate(d);
    return { date: iso, label: format(d, "EEE"), total: dailyMap[iso] || 0 };
  });

  const recentExpenses = [...monthExpenses].slice(0, 5);

  return (
    <div>
      <AppHeader />
      <div className="px-4 space-y-4">
        {loading ? (
          <>
            <SkeletonCard height="h-20" lines={3} />
            <SkeletonCard height="h-52" lines={4} />
            <SkeletonCard height="h-40" lines={3} />
          </>
        ) : (
          <>
            <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
              <p className="text-xs text-slate-400 mb-1">Spent this month</p>
              <p className="text-3xl font-bold text-slate-50 mb-3">
                {formatCurrency(monthTotal, currency)}
              </p>
              <div className="flex gap-4 pt-3 border-t border-slate-700/50">
                <div>
                  <p className="text-[11px] text-slate-500">This week</p>
                  <p className="text-sm font-semibold text-slate-300">
                    {formatCurrency(weekTotal, currency)}
                  </p>
                </div>
                <div className="w-px bg-slate-700" />
                <div>
                  <p className="text-[11px] text-slate-500">Transactions</p>
                  <p className="text-sm font-semibold text-slate-300">
                    {txCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
              <h2 className="text-sm font-semibold text-slate-300 mb-4">
                Category Breakdown
              </h2>
              {donutData.length > 0 ? (
                <DonutChart data={donutData as any} />
              ) : (
                <EmptyState
                  icon={Receipt}
                  title="No expenses yet"
                  description="Add your first expense using the + button below"
                />
              )}
            </div>

            <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <TrendingUp size={15} className="text-emerald-400" />
                Last 7 Days
              </h2>
              <AreaTrendChart data={trendData} />
            </div>

            <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-300">
                  Recent Expenses
                </h2>
                <Link
                  href="/history"
                  className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 transition-colors"
                >
                  See all <ChevronRight size={13} />
                </Link>
              </div>

              {recentExpenses.length === 0 ? (
                <EmptyState
                  icon={Receipt}
                  title="No expenses yet"
                  description="Tap the + button to log your first expense"
                />
              ) : (
                <div className="space-y-3">
                  {recentExpenses.map((exp) => {
                    const cat = catMap[exp.categoryId];
                    return (
                      <button
                        key={exp.id}
                        onClick={() => setEditExpense(exp)}
                        className="w-full flex items-center gap-3 group"
                      >
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `${cat?.color || "#64748B"}22`,
                          }}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cat?.color || "#64748B" }}
                          />
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <p className="text-sm font-medium text-slate-200 truncate">
                            {exp.note || cat?.name || "Expense"}
                          </p>
                          <p className="text-xs text-slate-500">{exp.date}</p>
                        </div>
                        <p className="text-sm font-semibold text-slate-200 shrink-0">
                          {formatCurrency(exp.amount, currency)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <ExpenseForm
        isOpen={Boolean(editExpense)}
        onClose={() => setEditExpense(null)}
        expense={editExpense}
      />
    </div>
  );
}
