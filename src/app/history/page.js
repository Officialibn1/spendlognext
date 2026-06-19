"use client";
import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import AppHeader from "@/components/layout/AppHeader";
import EmptyState from "@/components/ui/EmptyState";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ExpenseForm from "@/components/forms/ExpenseForm";
import Sheet from "@/components/ui/Sheet";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/utils/hooks/useToast";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatDateHeader,
  currentMonthRange,
  last7DaysRange,
  todayISO,
} from "@/utils/dateHelpers";

const RANGES = [
  { label: "Today", key: "today" },
  { label: "This Week", key: "week" },
  { label: "This Month", key: "month" },
  { label: "Custom", key: "custom" },
];

export default function HistoryPage() {
  const { currency } = useSettings();
  const { success, error } = useToast();
  const [activeRange, setActiveRange] = useState("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([]);
  const [catMap, setCatMap] = useState({});
  const [expanded, setExpanded] = useState({});
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [editExpense, setEditExpense] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function getRange() {
    switch (activeRange) {
      case "today":
        return { startDate: todayISO(), endDate: todayISO() };
      case "week":
        return last7DaysRange();
      case "month":
        return currentMonthRange();
      case "custom":
        return { startDate: customStart, endDate: customEnd };
      default:
        return currentMonthRange();
    }
  }

  useEffect(() => {
    const { startDate, endDate } = getRange();
    if (!startDate || !endDate) return;
    setLoading(true);
    Promise.all([
      import("@/services/expenseService").then((m) =>
        m.getExpenses({ startDate, endDate }),
      ),
      import("@/services/categoryService").then((m) => m.getCategories()),
    ])
      .then(([expenses, cats]) => {
        const map = Object.fromEntries(cats.map((c) => [c.id, c]));
        setCatMap(map);

        const byDay = {};
        for (const e of expenses) {
          const day = e.date.slice(0, 10);
          if (!byDay[day]) byDay[day] = [];
          byDay[day].push(e);
        }

        const g = Object.entries(byDay)
          .sort((a, b) => b[0].localeCompare(a[0]))
          .map(([date, items]) => {
            const dayTotal = items.reduce((s, e) => s + e.amount, 0);
            const byCat = {};
            for (const e of items) {
              if (!byCat[e.categoryId]) byCat[e.categoryId] = 0;
              byCat[e.categoryId] += e.amount;
            }
            return { date, items, dayTotal, byCat };
          });
        setGroups(g);
      })
      .finally(() => setLoading(false));
  }, [activeRange, customStart, customEnd, refreshKey]);

  async function handleDelete(id) {
    try {
      const { deleteExpense } = await import("@/services/expenseService");
      await deleteExpense(id);
      success("Expense deleted");
      setRefreshKey((k) => k + 1);
    } catch {
      error("Failed to delete expense");
    }
  }

  const range = getRange();
  const totalInRange = groups.reduce((s, g) => s + g.dayTotal, 0);

  return (
    <div>
      <AppHeader title="History" showSettings={false} />
      <div className="px-4 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setActiveRange(r.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border shrink-0
                ${
                  activeRange === r.key
                    ? "bg-emerald-500 border-emerald-500 text-white"
                    : "border-slate-600 text-slate-400 hover:border-slate-500"
                }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {activeRange === "custom" && (
          <div className="flex gap-2">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="flex-1 bg-[#1E293B] border border-slate-600 rounded-xl px-3 py-2 text-xs text-slate-200
                focus:outline-none focus:border-emerald-500"
            />
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="flex-1 bg-[#1E293B] border border-slate-600 rounded-xl px-3 py-2 text-xs text-slate-200
                focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {!loading && groups.length > 0 && (
          <div className="bg-[#1E293B] rounded-2xl px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">Total for period</span>
            <span className="text-sm font-bold text-emerald-400">
              {formatCurrency(totalInRange, currency)}
            </span>
          </div>
        )}

        {loading ? (
          <SkeletonList count={5} />
        ) : groups.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No expenses found"
            description="Try a different date range or add some expenses."
          />
        ) : (
          <div className="space-y-3">
            {groups.map(({ date, items, dayTotal, byCat }) => {
              const isExpanded = expanded[date];
              return (
                <div
                  key={date}
                  className="bg-[#1E293B] rounded-2xl overflow-hidden shadow-lg"
                >
                  <button
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [date]: !prev[date] }))
                    }
                    className="w-full flex items-center justify-between px-4 py-3"
                    aria-expanded={isExpanded}
                  >
                    <span className="text-sm font-semibold text-slate-200">
                      {formatDateHeader(date)}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-emerald-400">
                        {formatCurrency(dayTotal, currency)}
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={15} className="text-slate-400" />
                      ) : (
                        <ChevronDown size={15} className="text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-700/50 px-3 py-1">
                      {Object.entries(byCat).map(([catId, catTotal]) => {
                        const cat = catMap[catId];
                        return (
                          <div
                            key={catId}
                            className="flex items-center gap-2 py-1.5 px-1"
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{
                                backgroundColor: cat?.color || "#64748B",
                              }}
                            />
                            <span className="text-xs text-slate-400 flex-1">
                              {cat?.name || "Unknown"}
                            </span>
                            <span className="text-xs font-medium text-slate-300">
                              {formatCurrency(catTotal, currency)}
                            </span>
                          </div>
                        );
                      })}
                      <div className="border-t border-slate-700/30 mt-1" />
                    </div>
                  )}

                  <div className="divide-y divide-slate-700/30">
                    {items
                      .sort(
                        (a, b) =>
                          b.createdAt?.localeCompare(a.createdAt || "") || 0,
                      )
                      .map((exp) => {
                        const cat = catMap[exp.categoryId];
                        return (
                          <button
                            key={exp.id}
                            onClick={() => setSelectedExpense(exp)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-700/20 transition-colors text-left"
                          >
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: `${cat?.color || "#64748B"}22`,
                              }}
                            >
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{
                                  backgroundColor: cat?.color || "#64748B",
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-slate-200 truncate">
                                {exp.note || cat?.name || "Expense"}
                              </p>
                              {exp.note && (
                                <p className="text-xs text-slate-500">
                                  {cat?.name}
                                </p>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-slate-200 shrink-0">
                              {formatCurrency(exp.amount, currency)}
                            </p>
                          </button>
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Sheet
        isOpen={Boolean(selectedExpense)}
        onClose={() => setSelectedExpense(null)}
        title="Expense Options"
      >
        {selectedExpense && (
          <div className="space-y-3">
            <div className="bg-[#0F172A] rounded-xl p-4">
              <p className="text-sm text-slate-400">
                {catMap[selectedExpense.categoryId]?.name}
              </p>
              <p className="text-2xl font-bold text-slate-50 mt-1">
                {formatCurrency(selectedExpense.amount, currency)}
              </p>
              {selectedExpense.note && (
                <p className="text-sm text-slate-400 mt-1">
                  {selectedExpense.note}
                </p>
              )}
              <p className="text-xs text-slate-500 mt-2">
                {selectedExpense.date}
              </p>
            </div>
            <button
              onClick={() => {
                setEditExpense(selectedExpense);
                setSelectedExpense(null);
              }}
              className="w-full py-3 rounded-xl bg-[#0F172A] text-slate-200 text-sm font-medium
                hover:bg-slate-700 transition-colors"
            >
              Edit Expense
            </button>
            <button
              onClick={() => {
                setDeleteId(selectedExpense.id);
                setSelectedExpense(null);
              }}
              className="w-full py-3 rounded-xl bg-rose-500/10 text-rose-400 text-sm font-medium
                hover:bg-rose-500/20 transition-colors border border-rose-500/20"
            >
              Delete Expense
            </button>
          </div>
        )}
      </Sheet>

      <ExpenseForm
        isOpen={Boolean(editExpense)}
        onClose={() => setEditExpense(null)}
        expense={editExpense}
        onSaved={() => {
          setRefreshKey((k) => k + 1);
          setEditExpense(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => handleDelete(deleteId)}
        title="Delete expense?"
        message="This expense will be permanently removed."
        confirmLabel="Delete"
      />
    </div>
  );
}
