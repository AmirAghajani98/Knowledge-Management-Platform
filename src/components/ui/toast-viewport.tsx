"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useKnowledgeStore } from "@/store/knowledge-store";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const toasts = useKnowledgeStore((s) => s.toasts);
  const dismissToast = useKnowledgeStore((s) => s.dismissToast);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-5 z-[60] flex w-full max-w-sm flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon =
            toast.variant === "success"
              ? CheckCircle2
              : toast.variant === "danger"
                ? AlertCircle
                : Info;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-[var(--shadow-soft-lg)]"
            >
              <Icon
                size={17}
                className={cn(
                  "mt-0.5 shrink-0",
                  toast.variant === "success" &&
                    "text-[var(--color-success-500)] dark:text-[#63c399]",
                  toast.variant === "danger" &&
                    "text-[var(--color-danger-500)] dark:text-[#e3867f]",
                  (!toast.variant || toast.variant === "default") &&
                    "text-[var(--primary)]"
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="بستن پیام"
                className="flex size-6 shrink-0 items-center justify-center rounded text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              >
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
