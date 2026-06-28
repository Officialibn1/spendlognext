"use client";
import { useState } from "react";
import AppHeader from "@/components/layout/AppHeader";
import AreaTrendChart from "@/components/charts/AreaTrendChart";
import BarTrendChart from "@/components/charts/BarTrendChart";
import CategoryBarChart from "@/components/charts/CategoryBarChart";
import SkeletonCard from "@/components/ui/SkeletonCard";
import {
  lastNDaysRange,
  getWeeksInRange,
  getMonthsInRange,
} from "@/utils/dateHelpers";
import { format, subDays } from "date-fns";
import { useGetCategories } from "@/utils/hooks/useCategories";
import { useExpenses } from "@/utils/hooks/useExpenses";
import { useDailyTotals, useCategoryTotals } from "@/utils/hooks/useAnalytics";

function RangeTabs({
  options,
  active,
  onChange,
}: {
  options: { key: string; label: string }[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="flex gap-1.5 mb-3">
      {options.map((opt) => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 border
            ${active === opt.key ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-600 text-slate-400 hover:border-slate-500"}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function ChartSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
      <h2 className="text-sm font-semibold text-slate-300 mb-3">{title}</h2>
      {children}
    </div>
  );
}

const DAILY_OPTIONS = [
  { key: "7D", label: "7D" },
  { key: "14D", label: "14D" },
  { key: "30D", label: "30D" },
];
const WEEKLY_OPTIONS = [
  { key: "8W", label: "8W" },
  { key: "12W", label: "12W" },
];
const MONTHLY_OPTIONS = [
  { key: "6M", label: "6M" },
  { key: "12M", label: "12M" },
];

export default function InsightsPage() {
  const [dailyRange, setDailyRange] = useState("7D");
  const [weeklyRange, setWeeklyRange] = useState("8W");
  const [monthlyRange, setMonthlyRange] = useState("6M");

  const dailyN = parseInt(dailyRange) || 7;
  const weeklyN = (parseInt(weeklyRange) || 8) * 7;
  const monthlyN = (parseInt(monthlyRange) || 6) * 30;

  const dRange = lastNDaysRange(dailyN);
  const wRange = lastNDaysRange(weeklyN);
  const mRange = lastNDaysRange(monthlyN);

  const { categories: cats, loading: catsLoading } = useGetCategories();
  const { data: dailyTotals, isLoading: dailyLoading } = useDailyTotals(
    dRange.startDate,
    dRange.endDate,
  );
  const { data: catTotals, isLoading: catTotalsLoading } = useCategoryTotals(
    dRange.startDate,
    dRange.endDate,
  );
  const { expenses: wExpenses, loading: weeklyLoading } = useExpenses(
    wRange.startDate,
    wRange.endDate,
  );
  const { expenses: mExpenses, loading: monthlyLoading } = useExpenses(
    mRange.startDate,
    mRange.endDate,
  );

  const loading =
    catsLoading ||
    dailyLoading ||
    catTotalsLoading ||
    weeklyLoading ||
    monthlyLoading;

  const catMap = Object.fromEntries(cats.map((c) => [c.id, c]));

  // Daily — fill gaps since dailyTotals only contains days with activity
  const dailyMap = Object.fromEntries(
    (dailyTotals ?? []).map((d) => [d.date, d.total]),
  );
  const dailyData = Array.from({ length: dailyN }, (_, i) => {
    const d = subDays(new Date(), dailyN - 1 - i);
    const iso = format(d, "yyyy-MM-dd");
    return { label: format(d, "MMM d"), total: dailyMap[iso] || 0 };
  });

  // Weekly — bucket raw expenses client-side (no week-level analytics query yet)
  const weeks = getWeeksInRange(wRange.startDate, wRange.endDate);
  const weeklyData = weeks.map((w) => {
    const total = wExpenses
      .filter((e) => e.date >= w.startDate && e.date <= w.endDate)
      .reduce((s, e) => s + Number(e.amount), 0);
    return { label: w.label, total };
  });

  // Monthly — same idea, bucketed by month
  const months = getMonthsInRange(mRange.startDate, mRange.endDate);
  const monthlyData = months.map((m) => {
    const total = mExpenses
      .filter((e) => e.date >= m.startDate && e.date <= m.endDate)
      .reduce((s, e) => s + Number(e.amount), 0);
    return { label: m.label, total };
  });

  const categoryData = (catTotals ?? [])
    .map((ct) => {
      const cat = catMap[ct.categoryId];
      if (!cat) return null;
      return { name: cat.name, total: ct.total, color: cat.color };
    })
    .filter(
      (c): c is { name: string; total: number; color: string } => c !== null,
    )
    .sort((a, b) => b.total - a.total);

  return (
    <div>
      <AppHeader title="Insights" showSettings={false} />
      <div className="px-4 space-y-4">
        {loading ? (
          <>
            <SkeletonCard height="h-44" lines={3} />
            <SkeletonCard height="h-44" lines={3} />
            <SkeletonCard height="h-44" lines={3} />
          </>
        ) : (
          <>
            <ChartSection title="Daily Spending">
              <RangeTabs
                options={DAILY_OPTIONS}
                active={dailyRange}
                onChange={setDailyRange}
              />
              <AreaTrendChart data={dailyData} />
            </ChartSection>

            <ChartSection title="Weekly Trend">
              <RangeTabs
                options={WEEKLY_OPTIONS}
                active={weeklyRange}
                onChange={setWeeklyRange}
              />
              <BarTrendChart data={weeklyData} />
            </ChartSection>

            <ChartSection title="Monthly Trend">
              <RangeTabs
                options={MONTHLY_OPTIONS}
                active={monthlyRange}
                onChange={setMonthlyRange}
              />
              <BarTrendChart data={monthlyData} />
            </ChartSection>

            <ChartSection title="Category Breakdown">
              <p className="text-xs text-slate-500 mb-3">
                Based on last {dailyN} days
              </p>
              <CategoryBarChart data={categoryData} />
            </ChartSection>
          </>
        )}
      </div>
    </div>
  );
}
