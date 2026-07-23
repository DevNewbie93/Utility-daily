"use client";

import { useEffect, useState } from "react";
import { isMuted, playTap, setMuted } from "@/lib/sound";

export function MuteButton() {
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read localStorage after mount to avoid hydration mismatch
    setMutedState(isMuted());
  }, []);

  function toggle() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playTap();
  }

  return (
    <button
      onClick={toggle}
      aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 text-base shadow-sm ring-1 ring-black/5 backdrop-blur transition active:scale-90"
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
