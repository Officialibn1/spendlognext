import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as expenseService from "@/services/expenseService";
import { queryKeys } from "@/lib/queryKeys";
import { ExpenseFormSchema } from "@/lib/formSchemas";

export function useExpenses(startDate: string, endDate: string) {
  const query = useQuery({
    queryKey: queryKeys.expenses.all,
    queryFn: () => expenseService.getExpenses({ startDate, endDate }),
    enabled: Boolean(startDate && endDate),
  });

  return {
    expenses: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
  };
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ExpenseFormSchema) => expenseService.addExpense(data),
    onSuccess: () => {
      // Invalidate everything expense/analytics-related since we don't know
      // which date ranges or charts are currently on screen
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<ExpenseFormSchema>;
    }) => expenseService.updateExpense(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => expenseService.deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}
