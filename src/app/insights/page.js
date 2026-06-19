'use client';
import { useState, useEffect } from 'react';
import AppHeader from '@/components/layout/AppHeader';
import AreaTrendChart from '@/components/charts/AreaTrendChart';
import BarTrendChart from '@/components/charts/BarTrendChart';
import CategoryBarChart from '@/components/charts/CategoryBarChart';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { lastNDaysRange, getWeeksInRange, getMonthsInRange } from '@/utils/dateHelpers';
import { format, parseISO, startOfWeek, endOfWeek, subDays } from 'date-fns';

function RangeTabs({ options, active, onChange }) {
  return (
    <div className="flex gap-1.5 mb-3">
      {options.map(opt => (
        <button
          key={opt.key}
          onClick={() => onChange(opt.key)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all shrink-0 border
            ${active === opt.key
              ? 'bg-emerald-500 border-emerald-500 text-white'
              : 'border-slate-600 text-slate-400 hover:border-slate-500'
            }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function ChartSection({ title, children }) {
  return (
    <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
      <h2 className="text-sm font-semibold text-slate-300 mb-3">{title}</h2>
      {children}
    </div>
  );
}

export default function InsightsPage() {
  const [dailyRange, setDailyRange] = useState('7D');
  const [weeklyRange, setWeeklyRange] = useState('8W');
  const [monthlyRange, setMonthlyRange] = useState('6M');

  const [dailyData, setDailyData] = useState([]);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  const DAILY_OPTIONS = [
    { key: '7D', label: '7D' },
    { key: '14D', label: '14D' },
    { key: '30D', label: '30D' },
  ];
  const WEEKLY_OPTIONS = [
    { key: '8W', label: '8W' },
    { key: '12W', label: '12W' },
  ];
  const MONTHLY_OPTIONS = [
    { key: '6M', label: '6M' },
    { key: '12M', label: '12M' },
  ];

  function getDailyN() {
    return parseInt(dailyRange) || 7;
  }
  function getWeeklyN() {
    return parseInt(weeklyRange) * 7 || 56;
  }
  function getMonthlyN() {
    return parseInt(monthlyRange) * 30 || 180;
  }

  useEffect(() => {
    setLoading(true);
    Promise.all([
      import('@/services/expenseService'),
      import('@/services/categoryService'),
    ]).then(async ([expSvc, catSvc]) => {
      const { getExpenses, getCategoryTotals } = expSvc;
      const { getCategories } = catSvc;

      const dailyN = getDailyN();
      const weeklyN = getWeeklyN();
      const monthlyN = getMonthlyN();

      const dRange = lastNDaysRange(dailyN);
      const wRange = lastNDaysRange(weeklyN);
      const mRange = lastNDaysRange(monthlyN);

      const [dExpenses, wExpenses, mExpenses, cats, catTotals] = await Promise.all([
        getExpenses(dRange),
        getExpenses(wRange),
        getExpenses(mRange),
        getCategories(),
        getCategoryTotals(dRange.startDate, dRange.endDate),
      ]);

      const catMap = Object.fromEntries(cats.map(c => [c.id, c]));

      const dailyMap = {};
      for (const e of dExpenses) {
        const day = e.date.slice(0, 10);
        dailyMap[day] = (dailyMap[day] || 0) + e.amount;
      }
      const dailyArr = Array.from({ length: dailyN }, (_, i) => {
        const d = subDays(new Date(), dailyN - 1 - i);
        const iso = format(d, 'yyyy-MM-dd');
        return { label: format(d, 'MMM d'), total: dailyMap[iso] || 0 };
      });
      setDailyData(dailyArr);

      const weeks = getWeeksInRange(wRange.startDate, wRange.endDate);
      const weeklyArr = weeks.map(w => {
        const total = wExpenses
          .filter(e => e.date >= w.startDate && e.date <= w.endDate)
          .reduce((s, e) => s + e.amount, 0);
        return { label: w.label, total };
      });
      setWeeklyData(weeklyArr);

      const months = getMonthsInRange(mRange.startDate, mRange.endDate);
      const monthlyArr = months.map(m => {
        const total = mExpenses
          .filter(e => e.date >= m.startDate && e.date <= m.endDate)
          .reduce((s, e) => s + e.amount, 0);
        return { label: m.label, total };
      });
      setMonthlyData(monthlyArr);

      const catArr = catTotals
        .map(ct => {
          const cat = catMap[ct.categoryId];
          if (!cat) return null;
          return { name: cat.name, total: ct.total, color: cat.color };
        })
        .filter(Boolean)
        .sort((a, b) => b.total - a.total);
      setCategoryData(catArr);
    }).finally(() => setLoading(false));
  }, [dailyRange, weeklyRange, monthlyRange]);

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
              <RangeTabs options={DAILY_OPTIONS} active={dailyRange} onChange={setDailyRange} />
              <AreaTrendChart data={dailyData} />
            </ChartSection>

            <ChartSection title="Weekly Trend">
              <RangeTabs options={WEEKLY_OPTIONS} active={weeklyRange} onChange={setWeeklyRange} />
              <BarTrendChart data={weeklyData} />
            </ChartSection>

            <ChartSection title="Monthly Trend">
              <RangeTabs options={MONTHLY_OPTIONS} active={monthlyRange} onChange={setMonthlyRange} />
              <BarTrendChart data={monthlyData} />
            </ChartSection>

            <ChartSection title="Category Breakdown">
              <p className="text-xs text-slate-500 mb-3">Based on last {getDailyN()} days</p>
              <CategoryBarChart data={categoryData} />
            </ChartSection>
          </>
        )}
      </div>
    </div>
  );
}
