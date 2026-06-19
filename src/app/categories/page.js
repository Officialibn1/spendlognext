"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Tag, Pencil, Trash2 } from "lucide-react";
import AppHeader from "@/components/layout/AppHeader";
import EmptyState from "@/components/ui/EmptyState";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import CategoryForm from "@/components/forms/CategoryForm";
import { SkeletonList } from "@/components/ui/SkeletonCard";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/utils/hooks/useToast";
import { formatCurrency } from "@/utils/formatCurrency";
import { currentMonthRange } from "@/utils/dateHelpers";
import * as Icons from "lucide-react";

const ICON_MAP = {
  UtensilsCrossed: Icons.UtensilsCrossed,
  Car: Icons.Car,
  ShoppingBag: Icons.ShoppingBag,
  Zap: Icons.Zap,
  Heart: Icons.Heart,
  Tv: Icons.Tv,
  Coffee: Icons.Coffee,
  Plane: Icons.Plane,
  Home: Icons.Home,
  Gamepad2: Icons.Gamepad2,
  BookOpen: Icons.BookOpen,
  Dumbbell: Icons.Dumbbell,
  Music: Icons.Music,
  Camera: Icons.Camera,
  Gift: Icons.Gift,
  Globe: Icons.Globe,
  Briefcase: Icons.Briefcase,
  Baby: Icons.Baby,
  PawPrint: Icons.PawPrint,
  Wrench: Icons.Wrench,
};

function CatIcon({ name, size = 18, color = "currentColor" }) {
  const Comp = ICON_MAP[name] || Icons.Tag;
  return <Comp size={size} color={color} />;
}

export default function CategoriesPage() {
  const { currency } = useSettings();
  const { success, error } = useToast();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [deleteCat, setDeleteCat] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    const { startDate, endDate } = currentMonthRange();
    import("@/services/categoryService")
      .then((m) => m.getCategoriesWithTotals(startDate, endDate))
      .then(setCategories)
      .finally(() => setLoading(false));
  }, [refreshKey]);

  async function handleDelete(cat) {
    try {
      const { deleteCategory } = await import("@/services/categoryService");
      await deleteCategory(cat.id);
      success(`"${cat.name}" deleted`);
      setRefreshKey((k) => k + 1);
    } catch {
      error("Failed to delete category");
    }
  }

  function onSaved() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <div>
      <AppHeader title="Categories" showSettings={false} />
      <div className="px-4 space-y-4">
        <button
          onClick={() => {
            setEditCat(null);
            setFormOpen(true);
          }}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl
            border border-dashed border-emerald-500/40 text-emerald-400 text-sm font-medium
            hover:bg-emerald-500/10 transition-colors focus-visible:outline-emerald-500"
        >
          <Plus size={17} />
          New Category
        </button>

        {loading ? (
          <SkeletonList count={6} />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="No categories yet"
            description="Create your first category to start tracking expenses."
          />
        ) : (
          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-[#1E293B] rounded-2xl px-4 py-3.5 shadow-lg flex items-center gap-3"
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${cat.color}22` }}
                >
                  <CatIcon name={cat.icon} size={18} color={cat.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-200">
                    {cat.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(cat.total, currency)} this month
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditCat(cat);
                      setFormOpen(true);
                    }}
                    aria-label={`Edit ${cat.name}`}
                    className="w-8 h-8 flex items-center justify-center rounded-full
                      text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteCat(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className="w-8 h-8 flex items-center justify-center rounded-full
                      text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CategoryForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditCat(null);
        }}
        category={editCat}
        onSaved={onSaved}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteCat)}
        onClose={() => setDeleteCat(null)}
        onConfirm={() => handleDelete(deleteCat)}
        title={`Delete "${deleteCat?.name}"?`}
        message="All associated expense records will remain, but this category won't be usable for new ones."
        confirmLabel="Delete"
      />
    </div>
  );
}
