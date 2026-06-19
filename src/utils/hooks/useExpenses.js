import { useState, useEffect, useCallback } from 'react';
import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
  getDailyTotals,
  getCategoryTotals,
} from '@/services/expenseService';

export function useExpenses(filters = {}) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getExpenses(filters);
      setExpenses(data);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [filters.startDate, filters.endDate, filters.categoryId]);

  useEffect(() => {
    load();
  }, [load]);

  async function add(data) {
    await addExpense(data);
    await load();
  }

  async function update(id, data) {
    await updateExpense(id, data);
    await load();
  }

  async function remove(id) {
    await deleteExpense(id);
    await load();
  }

  return { expenses, loading, error, add, update, remove, reload: load };
}

export function useDailyTotals(startDate, endDate) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    setLoading(true);
    getDailyTotals(startDate, endDate)
      .then(setData)
      .finally(() => setLoading(false));
  }, [startDate, endDate]);

  return { data, loading };
}

export function useCategoryTotals(startDate, endDate) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    setLoading(true);
    getCategoryTotals(startDate, endDate)
      .then(setData)
      .finally(() => setLoading(false));
  }, [startDate, endDate]);

  return { data, loading };
}
