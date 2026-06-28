export const queryKeys = {
  categories: {
    all: ["categories"] as const,
  },
  expenses: {
    all: ["expenses"] as const,
    range: (startDate: string, endDate: string) =>
      ["expenses", "range", startDate, endDate] as const,
  },
  analytics: {
    dailyTotals: (startDate: string, endDate: string) =>
      ["analytics", "dailyTotals", startDate, endDate] as const,
    categoryTotals: (startDate: string, endDate: string) =>
      ["analytics", "categoryTotals", startDate, endDate] as const,
    dailyTotalsByCategory: (startDate: string, endDate: string) =>
      ["analytics", "dailyTotalsByCategory", startDate, endDate] as const,
    monthlyTotal: (year: number, month: number) =>
      ["analytics", "monthlyTotal", year, month] as const,
    weeklyTotal: (startDate: string, endDate: string) =>
      ["analytics", "weeklyTotal", startDate, endDate] as const,
  },
};
