'use client';
import Link from 'next/link';
import { Settings } from 'lucide-react';
import { format } from 'date-fns';

export default function AppHeader({ title = 'SpendLog', showSettings = true }) {
  const monthYear = format(new Date(), 'MMMM yyyy');

  return (
    <header className="flex items-center justify-between px-5 pt-12 pb-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">{title}</h1>
        {showSettings && (
          <p className="text-xs text-slate-400 mt-0.5">{monthYear}</p>
        )}
      </div>
      {showSettings && (
        <Link
          href="/settings"
          aria-label="Open settings"
          className="w-9 h-9 flex items-center justify-center rounded-full
            text-slate-400 hover:text-slate-200 hover:bg-slate-700/50
            transition-colors focus-visible:outline-emerald-500"
        >
          <Settings size={20} />
        </Link>
      )}
    </header>
  );
}
