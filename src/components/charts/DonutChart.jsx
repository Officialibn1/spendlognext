'use client';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useSettings } from '@/context/SettingsContext';
import { formatCurrency } from '@/utils/formatCurrency';

function CustomTooltip({ active, payload, currency }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-[#1E293B] border border-slate-600 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-slate-200">{item.name}</p>
      <p className="text-slate-400">{formatCurrency(item.value, currency)}</p>
    </div>
  );
}

export default function DonutChart({ data }) {
  const { currency } = useSettings();
  const total = data.reduce((s, d) => s + d.value, 0);

  if (!data.length) return null;

  return (
    <div className="space-y-4">
      <div className="relative h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-xs text-slate-400">Total</p>
          <p className="text-lg font-bold text-slate-50">{formatCurrency(total, currency)}</p>
        </div>
      </div>

      <div className="space-y-2">
        {data.map((item, i) => {
          const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
          return (
            <div key={i} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="flex-1 text-sm text-slate-300 truncate">{item.name}</span>
              <span className="text-xs text-slate-400">{pct}%</span>
              <span className="text-sm font-medium text-slate-200 w-24 text-right">
                {formatCurrency(item.value, currency)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
