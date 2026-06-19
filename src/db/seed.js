import { getDb } from './db';

const DEFAULT_CATEGORIES = [
  { name: 'Food & Drinks', color: '#F59E0B', icon: 'UtensilsCrossed' },
  { name: 'Transport', color: '#3B82F6', icon: 'Car' },
  { name: 'Shopping', color: '#8B5CF6', icon: 'ShoppingBag' },
  { name: 'Bills & Utilities', color: '#EF4444', icon: 'Zap' },
  { name: 'Health', color: '#10B981', icon: 'Heart' },
  { name: 'Entertainment', color: '#EC4899', icon: 'Tv' },
];

let _seedPromise = null;

export async function seedDefaultCategories() {
  if (_seedPromise) return _seedPromise;

  _seedPromise = (async () => {
    const db = getDb();
    const all = await db.categories.toArray();

    const seen = new Set();
    const dupeIds = [];
    for (const cat of all) {
      if (seen.has(cat.name)) {
        dupeIds.push(cat.id);
      } else {
        seen.add(cat.name);
      }
    }
    if (dupeIds.length > 0) {
      await db.categories.bulkDelete(dupeIds);
    }

    const remaining = all.length - dupeIds.length;
    if (remaining === 0) {
      const now = new Date().toISOString();
      await db.categories.bulkAdd(
        DEFAULT_CATEGORIES.map(cat => ({ ...cat, createdAt: now }))
      );
    }
  })();

  return _seedPromise;
}
