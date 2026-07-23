"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchLogsInRange } from "@/lib/stars";
import type { StarLog } from "@/lib/supabase";
import { playTap } from "@/lib/sound";
import { MuteButton } from "@/components/MuteButton";
import { DayDetailSheet } from "@/components/DayDetailSheet";
import {
  THAI_WEEKDAYS_SHORT,
  dateKey,
  formatThaiMonthYear,
} from "@/lib/date";

function buildGrid(viewDate: Date): (Date | null)[] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const startWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export default function CalendarPage() {
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [logs, setLogs] = useState<StarLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const load = useCallback(async (month: Date) => {
    setLoading(true);
    setError(false);
    try {
      const start = new Date(month.getFullYear(), month.getMonth(), 1);
      const end = new Date(month.getFullYear(), month.getMonth() + 1, 1);
      const data = await fetchLogsInRange(start.toISOString(), end.toISOString());
      setLogs(data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount / month change
    load(viewDate);
  }, [viewDate, load]);

  const logsByDay = useMemo(() => {
    const map = new Map<string, StarLog[]>();
    for (const log of logs) {
      const key = dateKey(new Date(log.created_at));
      const bucket = map.get(key);
      if (bucket) bucket.push(log);
      else map.set(key, [log]);
    }
    return map;
  }, [logs]);

  const cells = useMemo(() => buildGrid(viewDate), [viewDate]);

  function changeMonth(delta: number) {
    playTap();
    setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }

  const selectedLogs = selectedDate
    ? logsByDay.get(dateKey(selectedDate)) ?? []
    : [];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-5 pt-5">
        <Link
          href="/"
          onClick={playTap}
          className="flex items-center gap-1 rounded-full bg-white/70 px-3 py-1.5 text-sm text-[var(--color-ink)] shadow-sm ring-1 ring-black/5 backdrop-blur transition active:scale-95"
        >
          ← กลับ
        </Link>
        <h1 className="text-sm font-medium text-[var(--color-ink)]/70">
          ปฏิทิน
        </h1>
        <MuteButton />
      </header>

      <main className="flex flex-1 flex-col items-center gap-4 px-5 py-6">
        <div className="flex w-full max-w-md items-center justify-between">
          <button
            onClick={() => changeMonth(-1)}
            aria-label="เดือนก่อนหน้า"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 shadow-sm ring-1 ring-black/5 transition active:scale-90"
          >
            ‹
          </button>
          <span className="text-lg font-medium text-[var(--color-ink)]">
            {formatThaiMonthYear(viewDate)}
          </span>
          <button
            onClick={() => changeMonth(1)}
            aria-label="เดือนถัดไป"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 shadow-sm ring-1 ring-black/5 transition active:scale-90"
          >
            ›
          </button>
        </div>

        {error && (
          <div className="flex flex-col items-center gap-3 pt-10 text-center">
            <p className="text-[var(--color-cool-text)]">
              เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งนะ
            </p>
            <button
              onClick={() => load(viewDate)}
              className="rounded-full bg-[var(--color-cool-bg)] px-5 py-2 text-sm font-medium text-[var(--color-cool-text)] active:scale-95"
            >
              ลองใหม่
            </button>
          </div>
        )}

        {!error && (
          <div className="w-full max-w-md">
            <div className="mb-2 grid grid-cols-7 text-center text-xs text-[var(--color-ink)]/50">
              {THAI_WEEKDAYS_SHORT.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {loading
                ? Array.from({ length: 35 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-square animate-pulse rounded-xl bg-black/5"
                    />
                  ))
                : cells.map((cell, i) => {
                    if (!cell) return <div key={i} />;
                    const dayLogs = logsByDay.get(dateKey(cell));
                    const sum = dayLogs?.reduce((s, l) => s + l.delta, 0);
                    const isToday =
                      dateKey(cell) === dateKey(new Date());
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(cell)}
                        className={`flex aspect-square flex-col items-center justify-center gap-0.5 rounded-xl text-sm transition active:scale-90 ${
                          isToday
                            ? "bg-white ring-1 ring-black/10"
                            : "bg-white/50"
                        }`}
                      >
                        <span className="text-xs text-[var(--color-ink)]/60">
                          {cell.getDate()}
                        </span>
                        {sum !== undefined && (
                          <span
                            className={`text-xs font-semibold ${
                              sum >= 0
                                ? "text-[var(--color-positive-text)]"
                                : "text-[var(--color-cool-text)]"
                            }`}
                          >
                            {sum > 0 ? `+${sum}` : sum}
                          </span>
                        )}
                      </button>
                    );
                  })}
            </div>
          </div>
        )}
      </main>

      <DayDetailSheet
        date={selectedDate}
        logs={selectedLogs}
        onClose={() => setSelectedDate(null)}
      />
    </div>
  );
}
