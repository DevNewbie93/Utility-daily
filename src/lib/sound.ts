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
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => playTone(ctx, freq, now + i * 0.05, 0.15, 0.18));
}

// โน้ตเดียวโทนกลาง A4 สั้นๆ ไม่ไล่ลง ไม่ minor key กันฟังดูเศร้า
export function playNegative() {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 440, ctx.currentTime, 0.12, 0.14);
}

export function playTap() {
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 900, ctx.currentTime, 0.05, 0.08);
}
