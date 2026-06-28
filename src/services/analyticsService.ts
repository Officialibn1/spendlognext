async function parseErrorMessage(
  res: Response,
  fallback: string,
): Promise<string> {
  try {
    const body = await res.json();
    return body?.error || fallback;
  } catch {
    return fallback;
  }
}

export async function getDailyTotals(startDate: string, endDate: string) {
  const res = await fetch(
    `/api/analytics/daily-totals?startDate=${startDate}&endDate=${endDate}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, "Failed to fetch daily totals"),
    );
  }
  return res.json();
}

export async function getCategoryTotals(startDate: string, endDate: string) {
  const res = await fetch(
    `/api/analytics/category-totals?startDate=${startDate}&endDate=${endDate}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, "Failed to fetch category totals"),
    );
  }
  return res.json();
}

export async function getDailyTotalsByCategory(
  startDate: string,
  endDate: string,
) {
  const res = await fetch(
    `/api/analytics/daily-totals-by-category?startDate=${startDate}&endDate=${endDate}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, "Failed to fetch daily totals by category"),
    );
  }
  return res.json();
}

export async function getMonthlyTotal(
  year: number,
  month: number,
): Promise<number> {
  const res = await fetch(
    `/api/analytics/monthly-total?year=${year}&month=${month}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, "Failed to fetch monthly total"),
    );
  }
  const data = await res.json();
  return data.total;
}

export async function getWeeklyTotal(
  startDate: string,
  endDate: string,
): Promise<number> {
  const res = await fetch(
    `/api/analytics/weekly-total?startDate=${startDate}&endDate=${endDate}`,
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, "Failed to fetch weekly total"),
    );
  }
  const data = await res.json();
  return data.total;
}
