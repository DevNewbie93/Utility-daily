"use client";

const EMOJIS = [
  "🍦", "🍕", "🍔", "🍟", "🌭", "🍿", "🍩", "🍪",
  "🧁", "🍰", "🎂", "🍫", "🍬", "🍭", "🍉", "🍓",
  "🥤", "🧃", "🎮", "📱", "💻", "🎧", "📚", "✏️",
  "🖍️", "🎨", "🧸", "🪁", "🎲", "🧩", "⚽️", "🏀",
  "🎳", "🎯", "🎸", "🚲", "🛴", "🚗", "🚂", "✈️",
  "🛝", "🏊", "🎬", "🎪", "🎡", "🎢", "🦕", "🦖",
  "🐶", "🐱", "🐰", "🌈", "⭐", "🌟", "💫", "🏅",
  "🥇", "🎁", "🎈", "🎊",
];

export function EmojiPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (emoji: string) => void;
}) {
  return (
    <div className="grid max-h-40 grid-cols-8 gap-1 overflow-y-auto rounded-xl bg-black/[0.03] p-2">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onChange(emoji)}
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition active:scale-90 ${
            value === emoji
              ? "bg-[var(--color-positive-bg)] ring-2 ring-[var(--color-positive-text)]"
              : ""
          }`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
