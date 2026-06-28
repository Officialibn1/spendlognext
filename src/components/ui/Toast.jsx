"use client";
import { useToastContext } from "@/context/ToastContext";
import { CheckCircle, XCircle, X } from "lucide-react";

export default function ToastContainer() {
  const { toasts, removeToast } = useToastContext();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 right-0 z-100 w-mobile max-w-107.5 flex flex-col items-center gap-2 px-4 pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg
            animate-toastIn motion-reduce:animate-none
            max-w-mobile w-full
            ${
              toast.type === "success"
                ? "bg-emerald-500/80 border border-emerald-500/40 text-white"
                : "bg-rose-500/80 border border-rose-500/40 text-white"
            }`}
        >
          {toast.type === "success" ? (
            <CheckCircle size={18} className="shrink-0" />
          ) : (
            <XCircle size={18} className="shrink-0" />
          )}
          <span className="text-sm font-medium flex-1">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-70 hover:opacity-100 transition-opacity"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
