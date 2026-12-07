import { moodColor } from "@/components/skin-rating"

export const PANEL =
  "rounded-panel border border-white/80 bg-white/55 p-1.5 shadow-soft backdrop-blur-xl sm:max-w-md"
export const GAP = "0.25rem"
export const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

export const TONED_BG =
  "bg-(--tone,var(--neutral))"
// Saturated fill lit by a soft white glow on the inside edge; the colour lands just after the move.
export const GLOW =
  "shadow-[inset_0_0_10px_3px_oklch(1_0_0/0.8),0_1px_2px_oklch(0.3_0.03_150/0.06),0_10px_24px_-10px_var(--glow,var(--neutral-glow))]"
export const FILL_IN = "background-color 450ms ease-out 150ms, box-shadow 450ms ease-out 150ms"

/** CSS variables that tint a choice with a rating mood's hue (1–5). */
export const tone = (mood?: number) =>
  (mood
    ? {
        "--tone": moodColor(mood, 0.91),
        "--glow": moodColor(mood, 0.7, 0.55),
        "--ink": moodColor(mood, 0.4),
      }
    : {}) as React.CSSProperties
