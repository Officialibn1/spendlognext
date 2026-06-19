import Dexie from 'dexie';

let _db = null;

export function getDb() {
  if (!_db) {
    _db = new Dexie('SpendLogDB');
    _db.version(1).stores({
      categories: '++id, name, color, icon, createdAt',
      expenses: '++id, amount, note, categoryId, date, createdAt',
    });
  }
  return _db;
}
