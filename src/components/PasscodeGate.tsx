"use client";

import { useEffect, useState, type FormEvent } from "react";
import { playNegative, playPositive } from "@/lib/sound";

const UNLOCK_KEY = "chopinStars.unlocked";

type Status = "checking" | "locked" | "unlocked";

export function PasscodeGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>("checking");
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    const passcode = process.env.NEXT_PUBLIC_APP_PASSCODE;
    if (!passcode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read env/localStorage after mount to avoid hydration mismatch
      setStatus("unlocked");
      return;
    }
    setStatus(
      window.localStorage.getItem(UNLOCK_KEY) === "1" ? "unlocked" : "locked",
    );
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const passcode = process.env.NEXT_PUBLIC_APP_PASSCODE;
    if (value === passcode) {
      window.localStorage.setItem(UNLOCK_KEY, "1");
      playPositive();
      setStatus("unlocked");
      setError(false);
    } else {
      playNegative();
      setError(true);
    }
  }

  if (status === "checking") {
    return <div className="min-h-screen" />;
  }

  if (status === "locked") {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-xs rounded-3xl bg-white/80 p-8 text-center shadow-lg ring-1 ring-black/5 backdrop-blur"
        >
          <div className="mb-2 text-5xl">⭐</div>
          <h1 className="mb-6 text-lg font-medium text-[var(--color-ink)]">
            ดาวโชแปง
          </h1>
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(false);
            }}
            placeholder="รหัสผ่าน"
            className="mb-3 w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-center text-lg tracking-widest outline-none focus:border-[var(--color-positive-text)]"
          />
          {error && (
            <p className="mb-3 text-sm text-[var(--color-cool-text)]">
              รหัสไม่ถูกต้อง ลองอีกครั้งนะ
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-xl bg-[var(--color-positive-bg)] py-3 font-medium text-[var(--color-positive-text)] transition active:scale-95"
          >
            เข้าใช้งาน
          </button>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
