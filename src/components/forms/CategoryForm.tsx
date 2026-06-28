"use client";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Icons from "lucide-react";
import Sheet from "@/components/ui/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { useToast } from "@/utils/hooks/useToast";
import { categoryFormSchema, type CategoryFormSchema } from "@/lib/formSchemas";
import {
  useCreateCategory,
  useEditCategory,
} from "@/utils/hooks/useCategories";
import type { Category } from "@/db/schema";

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
  "#0fad0c",
  "#00f6fc",
  "#af87fe",
  "#e77fc0",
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
  "Milk",
  "Fish",
  "Cherry",
  "Sprout",
  "UsersRound",
  "Gem",
];

function IconPreview({
  name,
  size = 18,
  color,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const Comp = (Icons as any)[name] || Icons.Tag;
  return <Comp size={size} color={color} />;
}

interface CategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  category?: Category | null;
  onSaved?: () => void;
}

export default function CategoryForm({
  isOpen,
  onClose,
  category,
}: CategoryFormProps) {
  const { success, error } = useToast();
  const isEdit = Boolean(category);

  const form = useForm<CategoryFormSchema>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: "", color: "#10B981", icon: "Tag" },
  });

  const createCategory = useCreateCategory();
  const updateCategory = useEditCategory();

  useEffect(() => {
    if (!isOpen) return;
    form.reset(
      category
        ? { name: category.name, color: category.color, icon: category.icon }
        : { name: "", color: "#10B981", icon: "Tag" },
    );
  }, [isOpen, category]);

  async function onSubmit(values: CategoryFormSchema) {
    try {
      if (isEdit && category) {
        await updateCategory.mutateAsync({ id: category.id, data: values });
        success("Category updated");
      } else {
        await createCategory.mutateAsync(values);
        success("Category created");
      }
      onClose();
    } catch (err) {
      error(err.message);
    }
  }

  const watchedColor = form.watch("color");
  const watchedIcon = form.watch("icon");
  const watchedName = form.watch("name");

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Category" : "New Category"}
    >
      <form id="category-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          {/* Name */}
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="cat-name">Name</FieldLabel>
                <Input
                  {...field}
                  id="cat-name"
                  placeholder="e.g. Groceries"
                  autoFocus
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {/* Color */}
          <Controller
            name="color"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="cat-color">Color</FieldLabel>
                <div id="cat-color" className="flex flex-wrap gap-2">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select color ${color}`}
                      onClick={() => field.onChange(color)}
                      className="w-8 h-8 rounded-full transition-all focus-visible:outline-white"
                      style={{ backgroundColor: color }}
                    >
                      {field.value === color && (
                        <span className="flex items-center justify-center text-white">
                          <Icons.Check size={14} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {/* Icon */}
          <Controller
            name="icon"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="cat-icon">Icon</FieldLabel>
                <div id="cat-icon" className="grid grid-cols-5 gap-2">
                  {ICON_OPTIONS.map((iconName) => {
                    const isSelected = field.value === iconName;
                    return (
                      <button
                        key={iconName}
                        type="button"
                        aria-label={`Select icon ${iconName}`}
                        aria-pressed={isSelected}
                        onClick={() => field.onChange(iconName)}
                        className={`flex items-center justify-center w-full aspect-square rounded-xl
                          transition-all border
                          ${isSelected ? "border-transparent text-white" : "border-slate-600 text-slate-400 hover:border-slate-500"}`}
                        style={
                          isSelected ? { backgroundColor: watchedColor } : {}
                        }
                      >
                        <IconPreview
                          name={iconName}
                          size={18}
                          color={isSelected ? "white" : undefined}
                        />
                      </button>
                    );
                  })}
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {/* Live preview */}
          <div className="flex items-center gap-3 pt-1">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: watchedColor }}
            >
              <IconPreview name={watchedIcon} size={18} color="white" />
            </div>
            <span className="text-sm font-medium text-slate-200">
              {watchedName || "Preview"}
            </span>
          </div>
        </FieldGroup>
      </form>

      <Button
        type="submit"
        form="category-form"
        disabled={form.formState.isSubmitting}
        className="w-full py-3.5 mt-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-white font-semibold text-sm transition-colors disabled:opacity-60"
      >
        {form.formState.isSubmitting
          ? "Saving…"
          : isEdit
            ? "Save Changes"
            : "Create Category"}
      </Button>
    </Sheet>
  );
}
