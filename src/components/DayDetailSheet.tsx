"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { StarLog } from "@/lib/supabase";
import { formatThaiFullDate, formatTime } from "@/lib/date";

const TYPE_LABEL: Record<StarLog["type"], string> = {
  adjust: "ปรับ",
  direct_set: "แก้ไขตรงๆ",
  redeem: "แลกรางวัล",
};

export function DayDetailSheet({
  date,
  logs,
  onClose,
}: {
  date: Date | null;
  logs: StarLog[];
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {date && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/20"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="relative z-10 max-h-[70vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-black/10" />
            <h2 className="mb-4 text-lg font-medium text-[var(--color-ink)]">
              {formatThaiFullDate(date)}
            </h2>

            {logs.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--color-ink)]/50">
                ยังไม่มีบันทึกในวันนี้
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {logs.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between rounded-2xl bg-black/[0.03] px-4 py-3"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm text-[var(--color-ink)]">
                        {TYPE_LABEL[log.type]}
                        {log.note ? ` · ${log.note}` : ""}
                      </span>
                      <span className="text-xs text-[var(--color-ink)]/50">
                        {formatTime(log.created_at)}
                        {log.actor ? ` · ${log.actor}` : ""}
                      </span>
                    </div>
                    <span
                      className={`text-lg font-semibold ${
                        log.delta >= 0
                          ? "text-[var(--color-positive-text)]"
                          : "text-[var(--color-cool-text)]"
                      }`}
                    >
                      {log.delta > 0 ? `+${log.delta}` : log.delta}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-[var(--color-cool-bg)] py-3 font-medium text-[var(--color-cool-text)] transition active:scale-95"
            >
              ปิด
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
