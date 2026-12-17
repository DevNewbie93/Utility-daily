"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchTotalStars, insertStarLog } from "@/lib/stars";
import {
  archiveReward,
  createReward,
  fetchRewards,
  updateReward,
} from "@/lib/rewards";
import type { Reward } from "@/lib/supabase";
import { playPositive, playTap } from "@/lib/sound";
import { useToast } from "@/hooks/useToast";
import { ToastBanner } from "@/components/ToastBanner";
import { ErrorBanner } from "@/components/ErrorBanner";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { RewardFormModal } from "@/components/RewardFormModal";

export default function RewardsPage() {
  const [rewards, setRewards] = useState<Reward[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const { toastMessage, showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [redeemTarget, setRedeemTarget] = useState<Reward | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Reward | null>(null);
  const [redeeming, setRedeeming] = useState(false);
  const redeemingRef = useRef(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(false);
    try {
      const [rewardsData, totalData] = await Promise.all([
        fetchRewards(),
        fetchTotalStars(),
      ]);
      setRewards(rewardsData);
      setTotal(totalData);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch on mount
    load();
  }, [load]);

  function openCreate() {
    playTap();
    setEditingReward(null);
    setFormOpen(true);
  }

  function openEdit(reward: Reward) {
    playTap();
    setEditingReward(reward);
    setFormOpen(true);
  }

  async function handleFormSubmit(input: {
    name: string;
    cost: number;
    icon: string;
  }) {
    try {
      if (editingReward) {
        await updateReward(editingReward.id, input);
      } else {
        await createReward(input);
      }
      setFormOpen(false);
      await load();
    } catch {
      showToast("บันทึกไม่สำเร็จ ลองอีกครั้งนะ");
    }
  }

  async function handleArchiveConfirm() {
    if (!archiveTarget) return;
    try {
      await archiveReward(archiveTarget.id);
      setArchiveTarget(null);
      await load();
    } catch {
      showToast("ลบไม่สำเร็จ ลองอีกครั้งนะ");
    }
  }

  async function handleRedeemConfirm() {
    if (!redeemTarget || total === null || redeemingRef.current) return;
    const reward = redeemTarget;
    setRedeemTarget(null);
    redeemingRef.current = true;
    setRedeeming(true);
    setAlertMessage(null);
    try {
      await insertStarLog({
        delta: -reward.cost,
        type: "redeem",
        note: reward.name,
      });
      playPositive();
      showToast(`แลก ${reward.icon} ${reward.name} แล้ว 🎉`);
      setTotal((t) => (t ?? 0) - reward.cost);
    } catch {
      setAlertMessage("บันทึกดาวไม่สำเร็จ ลองใหม่อีกครั้ง");
      return;
    } finally {
      redeemingRef.current = false;
      setRedeeming(false);
    }
    // Read the real total back from the database after a successful redeem.
    try {
      setTotal(await fetchTotalStars());
    } catch {
      setAlertMessage("โหลดยอดดาวล่าสุดไม่สำเร็จ ลองใหม่อีกครั้ง");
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
          href="/"
          onClick={playTap}
          className="flex items-center gap-1 rounded-full bg-white/70 px-3 py-1.5 text-sm text-[var(--color-ink)] shadow-sm ring-1 ring-black/5 backdrop-blur transition active:scale-95"
        >
          ← กลับ
        </Link>
        <h1 className="text-sm font-medium text-[var(--color-ink)]/70">
          ของรางวัล{total !== null ? ` · ⭐ ${total}` : ""}
        </h1>
        <span className="w-[62px]" aria-hidden="true" />
      </header>

      <main className="flex flex-1 flex-col gap-4 px-5 py-6">
        {error && (
          <div className="flex flex-col items-center gap-3 pt-10 text-center">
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

        {!error && rewards === null && (
          <div className="grid animate-pulse grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-3xl bg-black/5" />
            ))}
          </div>
        )}

        {!error && rewards !== null && (
          <>
            {rewards.length === 0 && (
              <p className="pt-10 text-center text-sm text-[var(--color-ink)]/50">
                ยังไม่มีของรางวัล ลองเพิ่มดูสิ
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {rewards.map((reward) => {
                const affordable = total !== null && total >= reward.cost;
                const missing = total !== null ? reward.cost - total : 0;
                return (
                  <div
                    key={reward.id}
                    className="relative flex flex-col items-center gap-2 rounded-3xl bg-white/70 p-4 pt-6 text-center shadow-sm ring-1 ring-black/5"
                  >
                    <div className="absolute right-2 top-2 flex gap-2">
                      <button
                        onClick={() => openEdit(reward)}
                        aria-label="แก้ไขรางวัล"
                        className="text-xs text-[var(--color-ink)]/30"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => setArchiveTarget(reward)}
                        aria-label="ลบรางวัล"
                        className="text-xs text-[var(--color-ink)]/30"
                      >
                        🗑️
                      </button>
                    </div>
                    <div className="text-4xl">{reward.icon}</div>
                    <div className="text-sm font-medium text-[var(--color-ink)]">
                      {reward.name}
                    </div>
                    <div className="text-xs text-[var(--color-ink)]/60">
                      ⭐ {reward.cost}
                    </div>
                    <button
                      disabled={!affordable || redeeming}
                      onClick={() => setRedeemTarget(reward)}
                      className={`mt-1 w-full rounded-xl py-2 text-sm font-medium transition active:scale-95 ${
                        affordable
                          ? "bg-[var(--color-positive-bg)] text-[var(--color-positive-text)]"
                          : "bg-black/5 text-[var(--color-ink)]/40"
                      }`}
                    >
                      {affordable ? "แลก" : `ขาดอีก ${missing} ดาว`}
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              onClick={openCreate}
              className="mt-2 self-center rounded-full bg-white/70 px-5 py-3 text-sm font-medium text-[var(--color-ink)] shadow-sm ring-1 ring-black/5 transition active:scale-95"
            >
              + เพิ่มรางวัล
            </button>
          </>
        )}
      </main>

      <RewardFormModal
        open={formOpen}
        initial={editingReward}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={redeemTarget !== null}
        title={
          redeemTarget
            ? `แลก ${redeemTarget.icon} ${redeemTarget.name} ด้วย ${redeemTarget.cost} ดาว?`
            : ""
        }
        confirmLabel="แลกเลย"
        onConfirm={handleRedeemConfirm}
        onCancel={() => setRedeemTarget(null)}
      />

      <ConfirmDialog
        open={archiveTarget !== null}
        title={archiveTarget ? `นำ "${archiveTarget.name}" ออกจากรายการ?` : ""}
        confirmLabel="ลบ"
        onConfirm={handleArchiveConfirm}
        onCancel={() => setArchiveTarget(null)}
      />
    </div>
  );
}
