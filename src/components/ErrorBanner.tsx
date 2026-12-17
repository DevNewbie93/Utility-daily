"use client";

import { AnimatePresence, motion } from "framer-motion";

// Stays on screen until dismissed or replaced, unlike the short toast, so a
// failed save can never go unnoticed.
export function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="flex max-w-sm items-center gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 shadow-lg ring-1 ring-red-200"
          >
            <span>⚠️ {message}</span>
            <button
              onClick={onDismiss}
              aria-label="ปิดข้อความ"
              className="rounded-full px-2 py-0.5 text-red-700/70 active:scale-90"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
