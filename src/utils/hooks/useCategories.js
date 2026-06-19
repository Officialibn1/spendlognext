import { useState, useEffect, useCallback } from 'react';
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getCategoriesWithTotals,
} from '@/services/categoryService';

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function add(data) {
    await addCategory(data);
    await load();
  }

  async function update(id, data) {
    await updateCategory(id, data);
    await load();
  }

  async function remove(id) {
    await deleteCategory(id);
    await load();
  }

  return { categories, loading, add, update, remove, reload: load };
}

export function useCategoriesWithTotals(startDate, endDate) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    setLoading(true);
    getCategoriesWithTotals(startDate, endDate)
      .then(setData)
      .finally(() => setLoading(false));
  }, [startDate, endDate]);

  return { data, loading };
}
