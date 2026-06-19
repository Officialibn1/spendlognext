'use client';
import { useSettings } from '@/context/SettingsContext';
import { formatCurrency } from '@/utils/formatCurrency';

export default function CategoryBarChart({ data }) {
  const { currency } = useSettings();
  const max = Math.max(...data.map(d => d.total), 1);

  if (!data.length) return (
    <div className="py-8 flex items-center justify-center text-slate-500 text-sm">
      No data for this period
    </div>
  );

  const sorted = [...data].sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-3">
      {sorted.map((item, i) => {
        const pct = (item.total / max) * 100;
        return (
          <div key={i} className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-slate-300">{item.name}</span>
              </div>
              <span className="text-sm font-medium text-slate-200">
                {formatCurrency(item.total, currency)}
              </span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
