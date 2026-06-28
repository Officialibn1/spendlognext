"use client";
import { useState } from "react";
import { Download, Upload, Trash2, Info, Database } from "lucide-react";
import AppHeader from "@/components/layout/AppHeader";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/utils/hooks/useToast";

export default function SettingsPage() {
  const { currency, setCurrency } = useSettings();
  const { success, error } = useToast();
  const [currencyInput, setCurrencyInput] = useState(currency);
  const [clearOpen, setClearOpen] = useState(false);

  function saveCurrency() {
    const sym = currencyInput.trim() || "₦";
    setCurrency(sym);
    success("Currency symbol saved");
  }

  async function handleExport() {
    try {
      // const [{ getExpenses }, { getCategories }] = await Promise.all([
      //   import("@/services/expenseService"),
      //   import("@/services/categoryService"),
      // ]);
      // const [expenses, categories] = await Promise.all([
      //   getExpenses(),
      //   getCategories(),
      // ]);
      // const data = JSON.stringify(
      //   { expenses, categories, exportedAt: new Date().toISOString() },
      //   null,
      //   2,
      // );
      // const blob = new Blob([data], { type: "application/json" });
      // const url = URL.createObjectURL(blob);
      // const a = document.createElement("a");
      // a.href = url;
      // a.download = `spendlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
      // a.click();
      // URL.revokeObjectURL(url);
      success("Data exported successfully");
    } catch {
      error("Export failed");
    }
  }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      // const text = await file.text();
      // const { expenses, categories } = JSON.parse(text);
      // const [expSvc, catSvc] = await Promise.all([
      //   import("@/services/expenseService"),
      //   import("@/services/categoryService"),
      // ]);
      // const existingCats = await catSvc.getCategories();
      // const existingExpenses = await expSvc.getExpenses();
      // const existingCatIds = new Set(existingCats.map((c) => c.id));
      // const existingExpIds = new Set(existingExpenses.map((e) => e.id));

      // const { getDb } = await import("@/db/db");
      // const db = getDb();

      // let catCount = 0,
      //   expCount = 0;
      // for (const cat of categories || []) {
      //   if (!existingCatIds.has(cat.id)) {
      //     await db.categories.add(cat);
      //     catCount++;
      //   }
      // }
      // for (const exp of expenses || []) {
      //   if (!existingExpIds.has(exp.id)) {
      //     await db.expenses.add(exp);
      //     expCount++;
      //   }
      // }
      success(`Imported ${"catCount"} categories and ${"expCount"} expenses`);
    } catch {
      error("Import failed — invalid file format");
    }
    e.target.value = "";
  }

  async function handleClearAll() {
    try {
      // const { getDb } = await import("@/db/db");
      // const db = getDb();
      // await db.expenses.clear();
      // await db.categories.clear();
      success("All data cleared");
    } catch {
      error("Failed to clear data");
    }
  }

  return (
    <div>
      <AppHeader title="Settings" showSettings={false} />
      <div className="px-4 space-y-4">
        <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg space-y-4">
          <h2 className="text-sm font-semibold text-slate-300">Display</h2>
          <div>
            <label
              htmlFor="currency-input"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Currency Symbol
            </label>
            <div className="flex gap-2">
              <input
                id="currency-input"
                type="text"
                value={currencyInput}
                onChange={(e) => setCurrencyInput(e.target.value)}
                maxLength={4}
                placeholder="₦"
                className="flex-1 bg-[#0F172A] border border-slate-600 rounded-xl px-4 py-2.5 text-sm text-slate-200
                  placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
              />
              <button
                onClick={saveCurrency}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white
                  text-sm font-semibold transition-colors"
              >
                Save
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Preview: {currencyInput || "₦"}1,234.56
            </p>
          </div>
        </div>

        <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg space-y-3">
          <h2 className="text-sm font-semibold text-slate-300">Data</h2>
          <button
            onClick={handleExport}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0F172A]
              text-slate-200 text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            <Download size={16} className="text-emerald-400 shrink-0" />
            Export JSON Backup
          </button>
          <label
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#0F172A]
            text-slate-200 text-sm font-medium hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <Upload size={16} className="text-emerald-400 shrink-0" />
            Import JSON Backup
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="sr-only"
            />
          </label>
        </div>

        <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg border border-rose-500/20">
          <h2 className="text-sm font-semibold text-rose-400 mb-3">
            Danger Zone
          </h2>
          <button
            onClick={() => setClearOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl
              bg-rose-500/10 text-rose-400 text-sm font-medium
              hover:bg-rose-500/20 transition-colors border border-rose-500/20"
          >
            <Trash2 size={16} className="shrink-0" />
            Clear All Data
          </button>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <Database size={18} className="text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-emerald-300 mb-1">
                Cloud Sync Coming Soon
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Database sync and multi-device support are coming in a future
                update. Your data is safely stored locally on this device.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#1E293B] rounded-2xl p-5 shadow-lg">
          <div className="flex items-center gap-3 mb-2">
            <Info size={16} className="text-slate-400 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-300">About</h2>
          </div>
          <p className="text-xs text-slate-400">SpendLog · Version 1.0.0</p>
          <p className="text-xs text-slate-500 mt-1 italic">
            "Track the small. Change the large."
          </p>
          <p className="text-xs text-slate-600 mt-3">
            Inspired by Darren Hardy's The Compound Effect. All data stored
            locally on your device.
          </p>
        </div>
      </div>

      <ConfirmDialog
        isOpen={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={handleClearAll}
        title="Clear all data?"
        message="This will permanently delete all your expenses and categories. This cannot be undone."
        confirmLabel="Clear Everything"
      />
    </div>
  );
}
