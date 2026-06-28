import { useQuery } from "@tanstack/react-query";
import * as analyticsService from "@/services/analyticsService";
import { queryKeys } from "@/lib/queryKeys";

export function useDailyTotals(startDate: string, endDate: string) {
  return useQuery({
    queryKey: queryKeys.analytics.dailyTotals(startDate, endDate),
    queryFn: () => analyticsService.getDailyTotals(startDate, endDate),
    enabled: Boolean(startDate && endDate),
  });
}

export function useCategoryTotals(startDate: string, endDate: string) {
  return useQuery({
    queryKey: queryKeys.analytics.categoryTotals(startDate, endDate),
    queryFn: () => analyticsService.getCategoryTotals(startDate, endDate),
    enabled: Boolean(startDate && endDate),
  });
}

export function useDailyTotalsByCategory(startDate: string, endDate: string) {
  return useQuery({
    queryKey: queryKeys.analytics.dailyTotalsByCategory(startDate, endDate),
    queryFn: () =>
      analyticsService.getDailyTotalsByCategory(startDate, endDate),
    enabled: Boolean(startDate && endDate),
  });
}

export function useMonthlyTotal(year: number, month: number) {
  return useQuery({
    queryKey: queryKeys.analytics.monthlyTotal(year, month),
    queryFn: () => analyticsService.getMonthlyTotal(year, month),
  });
}
