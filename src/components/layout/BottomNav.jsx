"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Clock, BarChart2, Tag, Plus } from "lucide-react";
import { useState } from "react";
import ExpenseForm from "@/components/forms/ExpenseForm";

const NAV_ITEMS = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/history", icon: Clock, label: "History" },
  { href: null, icon: Plus, label: "Add", isFAB: true },
  { href: "/insights", icon: BarChart2, label: "Insights" },
  { href: "/categories", icon: Tag, label: "Categories" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [addOpen, setAddOpen] = useState(false);

  return (
    <>
      <nav
        aria-label="Main navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40"
      >
        <div className="w-full bg-[#1E293B]/95 backdrop-blur-md border-t border-slate-700/50 px-2 pb-safe">
          <div className="flex items-center justify-around h-16">
            {NAV_ITEMS.map((item) => {
              if (item.isFAB) {
                return (
                  <button
                    key="add"
                    onClick={() => setAddOpen(true)}
                    aria-label="Add new expense"
                    className="relative -top-5 w-14 h-14 rounded-full bg-emerald-500
                      flex items-center justify-center shadow-lg shadow-emerald-500/30
                      hover:bg-emerald-400 active:bg-emerald-600
                      transition-colors focus-visible:outline-white focus-visible:outline-2"
                  >
                    <Plus size={26} className="text-white" strokeWidth={2.5} />
                  </button>
                );
              }

              const isActive =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl
                    transition-colors focus-visible:outline-emerald-500
                    ${
                      isActive
                        ? "text-emerald-400"
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                >
                  <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <ExpenseForm isOpen={addOpen} onClose={() => setAddOpen(false)} />
    </>
  );
}
