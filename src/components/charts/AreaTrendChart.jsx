"use client";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Dot,
} from "recharts";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency, formatCompact } from "@/utils/formatCurrency";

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

export default function AreaTrendChart({ data }) {
  const { currency } = useSettings();

  if (!data.length)
    return (
      <div className="h-36 flex items-center justify-center text-slate-500 text-sm">
        No data for this period
      </div>
    );

  return (
    <div className="h-60">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 4, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#1E293B"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "#94A3B8", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#94A3B8", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCompact(v, currency)}
            domain={[0, (max) => Math.ceil(max * 1.15)]}
          />
          <Tooltip content={<CustomTooltip currency={currency} />} />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#10B981"
            strokeWidth={2}
            fill="url(#emeraldGrad)"
            dot={{ r: 3, fill: "#10B981", strokeWidth: 0 }}
            activeDot={{
              r: 5,
              fill: "#10B981",
              stroke: "#0F172A",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
