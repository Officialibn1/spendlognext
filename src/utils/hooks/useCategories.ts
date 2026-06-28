import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as categoryService from "@/services/categoryService";
import { queryKeys } from "@/lib/queryKeys";
import { Category, NewCategory } from "@/db/schema";
import { CategoryFormSchema } from "@/lib/formSchemas";

export function useGetCategories() {
  const query = useQuery<Category[]>({
    queryKey: queryKeys.categories.all,
    queryFn: categoryService.getCategories,
  });

  return {
    categories: query.data ?? [],
    error: query.error,
    loading: query.isLoading,
  };
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CategoryFormSchema) => categoryService.addCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useEditCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CategoryFormSchema>;
    }) => categoryService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => categoryService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useCategoriesWithTotals(startDate: string, endDate: string) {
  const query = useQuery({
    queryKey: ["categories", "withTotals", startDate, endDate],
    queryFn: () => categoryService.getCategoriesWithTotals(startDate, endDate),
    enabled: Boolean(startDate && endDate),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}
