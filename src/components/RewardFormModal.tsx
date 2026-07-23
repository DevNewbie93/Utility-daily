"use client";

import { useEffect, useState, type FormEvent } from "react";
import { EmojiPicker } from "./EmojiPicker";
import type { Reward } from "@/lib/supabase";

export function RewardFormModal({
  open,
  initial,
  onCancel,
  onSubmit,
}: {
  open: boolean;
  initial: Reward | null;
  onCancel: () => void;
  onSubmit: (input: { name: string; cost: number; icon: string }) => void;
}) {
  const [name, setName] = useState("");
  const [cost, setCost] = useState("");
  const [icon, setIcon] = useState("🎁");

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form fields whenever the modal opens
      setName(initial?.name ?? "");
      setCost(initial ? String(initial.cost) : "");
      setIcon(initial?.icon ?? "🎁");
    }
  }, [open, initial]);

  if (!open) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedCost = Math.round(Number(cost));
    if (!name.trim() || !Number.isFinite(parsedCost) || parsedCost <= 0) return;
    onSubmit({ name: name.trim(), cost: parsedCost, icon });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/20" onClick={onCancel} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-medium text-[var(--color-ink)]">
          {initial ? "แก้ไขรางวัล" : "เพิ่มรางวัล"}
        </h2>
        <div className="flex items-center justify-center text-4xl">{icon}</div>
        <EmojiPicker value={icon} onChange={setIcon} />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ชื่อรางวัล"
          className="rounded-xl border border-black/10 px-4 py-2.5 outline-none focus:border-[var(--color-positive-text)]"
        />
        <input
          type="number"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
          placeholder="จำนวนดาว"
          className="rounded-xl border border-black/10 px-4 py-2.5 outline-none focus:border-[var(--color-positive-text)]"
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl bg-[var(--color-cool-bg)] py-2.5 font-medium text-[var(--color-cool-text)] transition active:scale-95"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="flex-1 rounded-xl bg-[var(--color-positive-bg)] py-2.5 font-medium text-[var(--color-positive-text)] transition active:scale-95"
          >
            บันทึก
          </button>
        </div>
      </form>
    </div>
  );
}
