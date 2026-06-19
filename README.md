# SpendLog

> Track the small. Change the large.

A mobile-first Progressive Web App for personal expense tracking, inspired by Darren Hardy's *The Compound Effect*. Built to let a busy professional log an expense in under 10 seconds on their phone.

---

## Running the App

```bash
pnpm dev
```

---

## V1 Architecture

All data is stored **locally on the device** using IndexedDB via [Dexie.js](https://dexie.org). No backend, no auth, no network calls — 100% offline after first load.

### The Golden Rule: Always Use the Service Layer

**No component ever imports from `src/db/db.js` directly.**

Every database operation goes through:
- `src/services/expenseService.js`
- `src/services/categoryService.js`

This is the most important architectural constraint — it makes V2 migration a one-file change.

---

## V2 Migration Path

When you're ready to add a real backend (multi-device sync, auth, cloud backup):

### Step 1 — Create the database schema
Use Prisma (recommended) or Drizzle ORM. Mirror the Dexie tables:

```prisma
model Category {
  id        Int      @id @default(autoincrement())
  name      String
  color     String
  icon      String
  createdAt DateTime @default(now())
  expenses  Expense[]
}

model Expense {
  id         Int      @id @default(autoincrement())
  amount     Float
  note       String?
  categoryId Int
  category   Category @relation(fields: [categoryId], references: [id])
  date       String
  createdAt  DateTime @default(now())
}
```

### Step 2 — Implement the stubbed API routes

Fill in the stubs at `src/app/api/expenses/route.js` and `src/app/api/categories/route.js`:

```js
// src/app/api/expenses/route.js
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // your db client

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const expenses = await prisma.expense.findMany({ /* apply filters */ });
  return NextResponse.json(expenses);
}

export async function POST(req) {
  const data = await req.json();
  const expense = await prisma.expense.create({ data });
  return NextResponse.json(expense, { status: 201 });
}
```

### Step 3 — Update the service layer (one file each)

Replace Dexie calls with `fetch` calls in `expenseService.js` and `categoryService.js`:

```js
// Before (V1):
export async function addExpense(data) {
  const db = getDb();
  return db.expenses.add({ ...data, createdAt: new Date().toISOString() });
}

// After (V2):
export async function addExpense(data) {
  const res = await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to add expense');
  return res.json();
}
```

### Step 4 — Add authentication

Add [NextAuth.js](https://next-auth.js.org) to `src/app/layout.js`:

```js
import { SessionProvider } from 'next-auth/react';
// Wrap <Providers> in <SessionProvider>
```

### Step 5 — Zero UI changes needed

All screen components (`app/page.js`, `app/history/page.js`, etc.) and chart components call the service layer — they have no knowledge of whether the data comes from Dexie or an API. **No changes needed to any screen component or chart.**

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| Local Storage | Dexie.js (IndexedDB) |
| Icons | Lucide React |
| PWA | next-pwa (Workbox) |
| Date Handling | date-fns |
| Language | JavaScript (no TypeScript) |

---

## File Structure

```
src/
  app/               ← Next.js App Router pages
  components/
    layout/          ← AppHeader, BottomNav
    ui/              ← Sheet, Toast, SkeletonCard, ConfirmDialog, EmptyState
    forms/           ← ExpenseForm, CategoryForm
    charts/          ← DonutChart, AreaTrendChart, BarTrendChart, CategoryBarChart
  services/          ← ← THE LAYER TO SWAP IN V2
    expenseService.js
    categoryService.js
  db/                ← Dexie schema + seed (V1 only, never import outside services/)
  hooks/             ← useExpenses, useCategories, useDateRange, useToast
  utils/             ← formatCurrency, dateHelpers
  context/           ← SettingsContext (currency), ToastContext
```
