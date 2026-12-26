"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-20 left-4 right-4 z-[90] flex flex-col items-center gap-2 md:bottom-6 md:left-auto md:right-6 md:items-end"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : toast.type === "warning" ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          ) : toast.type === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-sky-400" />
          );

        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "animate-slide-in-up pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-xl",
              toast.type === "success" &&
                "border-emerald-500/30 bg-[#101c17]/95 text-emerald-100",
              toast.type === "warning" &&
                "border-amber-500/35 bg-[#1f1910]/95 text-amber-100",
              toast.type === "error" &&
                "border-rose-500/35 bg-[#221217]/95 text-rose-100",
              toast.type === "info" &&
                "border-sky-500/30 bg-[#101722]/95 text-sky-100"
            )}
          >
            {icon}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
