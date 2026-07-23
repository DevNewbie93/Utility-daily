let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

const MUTE_KEY = "chopinStars.muted";

export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(muted: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  peakGain: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

// โน้ตไล่ขึ้น C5 → E5 → G5 เสียงร่าเริงสั้นๆ
export function playPositive() {
  if (isMuted()) return;
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => playTone(ctx, freq, now + i * 0.05, 0.15, 0.18));
}

// โน้ตเดียวโทนกลาง A4 สั้นๆ ไม่ไล่ลง ไม่ minor key กันฟังดูเศร้า
export function playNegative() {
  if (isMuted()) return;
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 440, ctx.currentTime, 0.12, 0.14);
}

export function playTap() {
  if (isMuted()) return;
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 900, ctx.currentTime, 0.05, 0.08);
}
