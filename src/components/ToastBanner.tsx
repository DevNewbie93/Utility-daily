"use client";

import { AnimatePresence, motion } from "framer-motion";

export function ToastBanner({ message }: { message: string | null }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="rounded-full bg-white/90 px-5 py-2 text-sm font-medium text-[var(--color-ink)] shadow-lg ring-1 ring-black/5 backdrop-blur"
          >
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
