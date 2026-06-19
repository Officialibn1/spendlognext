'use client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useSettings } from '@/context/SettingsContext';
import { formatCurrency, formatCompact } from '@/utils/formatCurrency';

function CustomTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1E293B] border border-slate-600 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="text-slate-400 mb-0.5">{label}</p>
      <p className="font-semibold text-emerald-400">
        {formatCurrency(payload[0].value, currency)}
      </p>
    </div>
  );
}

export default function BarTrendChart({ data }) {
  const { currency } = useSettings();
  const max = Math.max(...data.map(d => d.total), 1);

  if (!data.length) return (
    <div className="h-36 flex items-center justify-center text-slate-500 text-sm">
      No data for this period
    </div>
  );

  return (
    <div className="h-40">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94A3B8', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => formatCompact(v, currency)}
          />
          <Tooltip content={<CustomTooltip currency={currency} />} />
          <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={40}>
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.total === max ? '#10B981' : '#1E293B'}
                stroke={entry.total === max ? '#10B981' : '#334155'}
                strokeWidth={1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
