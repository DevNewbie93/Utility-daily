"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { fetchTotalStars, insertStarLog } from "@/lib/stars";
import { playNegative, playPositive, playTap } from "@/lib/sound";
import { useToast } from "@/hooks/useToast";
import { ToastBanner } from "@/components/ToastBanner";
import { ErrorBanner } from "@/components/ErrorBanner";

const SAVE_FAILED = "บันทึกดาวไม่สำเร็จ ลองใหม่อีกครั้ง";
const RELOAD_FAILED = "โหลดยอดดาวล่าสุดไม่สำเร็จ ลองใหม่อีกครั้ง";

const POSITIVE_STEPS = [1, 2, 5];
const NEGATIVE_STEPS = [-1, -2, -5];

export default function HomePage() {
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const savingRef = useRef(false);
  const hasTotalRef = useRef(false);

  useEffect(() => {
    hasTotalRef.current = total !== null;
  }, [total]);
  const totalVersionRef = useRef(0);
  const { toastMessage, showToast } = useToast();

  const load = useCallback(async () => {
    const requestedAtVersion = totalVersionRef.current;
    setError(false);
    try {
      const t = await fetchTotalStars();
      // A focus refresh can finish after a button press. Do not let that stale
      // response replace the newer optimistic total shown to the user.
      if (requestedAtVersion === totalVersionRef.current) {
        setTotal(t);
      }
    } catch {
      if (requestedAtVersion === totalVersionRef.current) {
        // Nothing on screen yet: show the full-page retry. Otherwise keep the
        // number visible and raise the alert.
        if (hasTotalRef.current) setAlertMessage(RELOAD_FAILED);
        else setError(true);
      }
    }
  }, []);

  // After a save succeeds, read the real total back from the database so the
  // screen shows what is stored (and picks up taps made on the other phone).
  const reloadAfterSave = useCallback(async () => {
    const requestedAtVersion = totalVersionRef.current;
    try {
      const t = await fetchTotalStars();
      if (requestedAtVersion === totalVersionRef.current) setTotal(t);
    } catch {
      setAlertMessage(RELOAD_FAILED);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch on mount
    load();
    function onVisible() {
      if (document.visibilityState === "visible") load();
    }
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", load);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  async function handleAdjust(delta: number) {
    if (total === null || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setAlertMessage(null);
    totalVersionRef.current += 1;
    setTotal((t) => (t ?? 0) + delta);
    if (delta > 0) playPositive();
    else playNegative();
    showToast(delta > 0 ? `+${delta} ดาว 🎉` : `${delta} ดาว`);
    try {
      await insertStarLog({ delta, type: "adjust" });
      await reloadAfterSave();
    } catch {
      totalVersionRef.current += 1;
      setTotal((t) => (t ?? 0) - delta);
      setAlertMessage(SAVE_FAILED);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function startEdit() {
    if (total === null || savingRef.current) return;
    setEditValue(String(total));
    setEditing(true);
    playTap();
  }

  async function confirmEdit() {
    const newValue = Math.round(Number(editValue));
    if (total === null || !Number.isFinite(newValue)) {
      setEditing(false);
      return;
    }
    const delta = newValue - total;
    setEditing(false);
    if (delta === 0 || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setAlertMessage(null);
    const previous = total;
    totalVersionRef.current += 1;
    setTotal(newValue);
    try {
      await insertStarLog({ delta, type: "direct_set" });
      playPositive();
      await reloadAfterSave();
    } catch {
      totalVersionRef.current += 1;
      setTotal(previous);
      setAlertMessage(SAVE_FAILED);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <ToastBanner message={toastMessage} />
      <ErrorBanner
        message={alertMessage}
        onDismiss={() => setAlertMessage(null)}
      />

      <header className="flex items-center justify-between px-5 pt-5">
        <Link
          href="/calendar"
          onClick={playTap}
          className="flex items-center gap-1 rounded-full bg-white/70 px-3 py-1.5 text-sm text-[var(--color-ink)] shadow-sm ring-1 ring-black/5 backdrop-blur transition active:scale-95"
        >
          📅 ปฏิทิน
        </Link>
        <Link
          href="/rewards"
          onClick={playTap}
          className="flex items-center gap-1 rounded-full bg-white/70 px-3 py-1.5 text-sm text-[var(--color-ink)] shadow-sm ring-1 ring-black/5 backdrop-blur transition active:scale-95"
        >
          🎁 ของรางวัล
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-12 px-6 pb-10">
        {error && (
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-[var(--color-cool-text)]">
              เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งนะ
            </p>
            <button
              onClick={load}
              className="rounded-full bg-[var(--color-cool-bg)] px-5 py-2 text-sm font-medium text-[var(--color-cool-text)] active:scale-95"
            >
              ลองใหม่
            </button>
          </div>
        )}

        {!error && total === null && (
          <div className="flex animate-pulse flex-col items-center gap-8">
            <div className="h-28 w-48 rounded-3xl bg-black/5" />
            <div className="grid w-full max-w-sm grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-16 rounded-2xl bg-black/5" />
              ))}
            </div>
          </div>
        )}

        {!error && total !== null && (
          <>
            {editing ? (
              <div className="flex flex-col items-center gap-5">
                <input
                  type="number"
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="w-48 rounded-2xl border border-black/10 bg-white py-2 text-center text-5xl font-bold text-[var(--color-ink)] outline-none focus:border-[var(--color-positive-text)]"
                />
                <div className="flex gap-3">
                  <button
                    onClick={confirmEdit}
                    className="rounded-full bg-[var(--color-positive-bg)] px-6 py-2 font-medium text-[var(--color-positive-text)] transition active:scale-95"
                  >
                    ✓ บันทึก
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="rounded-full bg-[var(--color-cool-bg)] px-6 py-2 font-medium text-[var(--color-cool-text)] transition active:scale-95"
                  >
                    ✕ ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={startEdit}
                disabled={saving}
                className="flex flex-col items-center gap-1 transition active:scale-95 disabled:cursor-wait"
                aria-label="แตะเพื่อแก้ไขจำนวนดาว"
              >
                <motion.div
                  key={total}
                  aria-live="polite"
                  aria-atomic="true"
                  initial={{ scale: 0.88 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 14 }}
                  className="text-[96px] font-bold leading-none text-[var(--color-ink)] sm:text-[120px]"
                >
                  {total}
                </motion.div>
                <div className="text-4xl">⭐</div>
              </button>
            )}

            <div className="grid w-full max-w-sm grid-cols-3 gap-3">
              {POSITIVE_STEPS.map((n) => (
                <button
                  key={n}
                  onClick={() => handleAdjust(n)}
                  disabled={saving}
                  className="rounded-2xl bg-[var(--color-positive-bg)] py-4 text-xl font-semibold text-[var(--color-positive-text)] shadow-sm transition active:scale-90 disabled:opacity-50"
                >
                  +{n}
                </button>
              ))}
              {NEGATIVE_STEPS.map((n) => (
                <button
                  key={n}
                  onClick={() => handleAdjust(n)}
                  disabled={saving}
                  className="rounded-2xl bg-[var(--color-cool-bg)] py-4 text-xl font-semibold text-[var(--color-cool-text)] shadow-sm transition active:scale-90 disabled:opacity-50"
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
