"use client";
import { useState, useEffect } from "react";
import Sheet from "@/components/ui/Sheet";
import { useToast } from "@/utils/hooks/useToast";
import * as Icons from "lucide-react";

const PRESET_COLORS = [
  "#F59E0B",
  "#3B82F6",
  "#8B5CF6",
  "#EF4444",
  "#10B981",
  "#EC4899",
  "#F97316",
  "#14B8A6",
  "#6366F1",
  "#84CC16",
  "#E11D48",
  "#0EA5E9",
];

const ICON_OPTIONS = [
  "UtensilsCrossed",
  "Car",
  "ShoppingBag",
  "Zap",
  "Heart",
  "Tv",
  "Coffee",
  "Plane",
  "Home",
  "Gamepad2",
  "BookOpen",
  "Dumbbell",
  "Music",
  "Camera",
  "Gift",
  "Globe",
  "Briefcase",
  "Baby",
  "PawPrint",
  "Wrench",
];

function IconPreview({ name, size = 18, color }) {
  const Comp = Icons[name] || Icons.Tag;
  return <Comp size={size} color={color} />;
}

const EMPTY = { name: "", color: "#10B981", icon: "Tag" };

export default function CategoryForm({ isOpen, onClose, category, onSaved }) {
  const { success, error } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(category);

  useEffect(() => {
    if (isOpen) {
      setForm(
        category
          ? { name: category.name, color: category.color, icon: category.icon }
          : EMPTY,
      );
    }
  }, [isOpen, category]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return error("Category name is required");
    setSaving(true);
    try {
      const { addCategory, updateCategory } =
        await import("@/services/categoryService");
      if (isEdit) {
        await updateCategory(category.id, form);
        success("Category updated");
      } else {
        await addCategory(form);
        success("Category created");
      }
      onSaved?.();
      onClose();
    } catch {
      error("Failed to save category");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Category" : "New Category"}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="cat-name"
            className="block text-xs font-medium text-slate-400 mb-1.5"
          >
            Name
          </label>
          <input
            id="cat-name"
            type="text"
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="e.g. Groceries"
            autoFocus
            className="w-full bg-[#0F172A] border border-slate-600 rounded-xl
              px-4 py-3 text-sm text-slate-200 placeholder-slate-600
              focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Color
          </label>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Select color ${color}`}
                onClick={() => setForm((prev) => ({ ...prev, color }))}
                className="w-8 h-8 rounded-full transition-all focus-visible:outline-white"
                style={{ backgroundColor: color }}
              >
                {form.color === color && (
                  <span className="flex items-center justify-center text-white">
                    <Icons.Check size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Icon
          </label>
          <div className="grid grid-cols-5 gap-2">
            {ICON_OPTIONS.map((iconName) => (
              <button
                key={iconName}
                type="button"
                aria-label={`Select icon ${iconName}`}
                aria-pressed={form.icon === iconName}
                onClick={() => setForm((prev) => ({ ...prev, icon: iconName }))}
                className={`flex items-center justify-center w-full aspect-square rounded-xl
                  transition-all border
                  ${
                    form.icon === iconName
                      ? "border-transparent text-white"
                      : "border-slate-600 text-slate-400 hover:border-slate-500"
                  }`}
                style={
                  form.icon === iconName ? { backgroundColor: form.color } : {}
                }
              >
                <IconPreview
                  name={iconName}
                  size={18}
                  color={form.icon === iconName ? "white" : undefined}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: form.color }}
          >
            <IconPreview name={form.icon} size={18} color="white" />
          </div>
          <span className="text-sm font-medium text-slate-200">
            {form.name || "Preview"}
          </span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400
            active:bg-emerald-600 text-white font-semibold text-sm
            transition-colors disabled:opacity-60"
        >
          {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Category"}
        </button>
      </form>
    </Sheet>
  );
}
