"use client"

import { useId } from "react"

import { cn } from "@/lib/utils"

// Slightly lopsided blob so the faces feel drawn, not stamped.
const HEAD = "M16 3.2c7.2-.3 13 5.3 12.8 12.7-.2 7.4-5.6 13-12.9 13S3 23.4 3.2 15.9C3.4 8.6 9 3.5 16 3.2z"

export const MOODS = [
  // shade: degrees the shadow hue shifts toward SHADE_HUE (negative = away), tuned per face.
  { value: 1, label: "Rough", hue: 25, chroma: 0.13, shade: 30 },
  { value: 2, label: "Bad", hue: 55, chroma: 0.13, shade: 45 },
  { value: 3, label: "Okay", hue: 90, chroma: 0.12, shade: 47 },
  { value: 4, label: "Good", hue: 130, chroma: 0.14, shade: 16 },
  { value: 5, label: "Great", hue: 155, chroma: 0.13, shade: 90 },
]

// Same lightness across hues so no face shouts louder than another.
export const moodColor = (mood: number, l = 0.78, alpha = 1) => {
  const m = MOODS[mood - 1]
  return `oklch(${l} ${m.chroma} ${m.hue} / ${alpha})`
}

// Hue-shifted light: shadows lean toward purple (yellow→amber, not green), highlights toward yellow.
const SHADE_HUE = 300
const LIGHT_HUE = 90
// Shortest way round the wheel, capped at |max| degrees; negative max pushes away instead.
const nudge = (from: number, to: number, max: number) => {
  const delta = ((to - from + 540) % 360) - 180
  const limit = Math.abs(max)
  return from + Math.sign(max) * Math.max(-limit, Math.min(limit, delta))
}

const shadeColor = (mood: number) => {
  const m = MOODS[mood - 1]
  return `oklch(0.75 ${m.chroma * 1.1} ${nudge(m.hue, SHADE_HUE, m.shade)})`
}

const lightColor = (mood: number) => {
  const m = MOODS[mood - 1]
  return `oklch(0.93 ${m.chroma * 0.9} ${nudge(m.hue, LIGHT_HUE, 8)} / 0.9)`
}

function Face({ mood, className }: { mood: number; className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={HEAD} />
        </clipPath>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      {/* Flat base with two blurred colour pools on top: a haze, not a lit sphere. */}
      <path d={HEAD} fill={moodColor(mood, 0.84)} />
      <g clipPath={`url(#${id}c)`} filter={`url(#${id}b)`}>
        <ellipse cx="22" cy="23" rx="10" ry="8" fill={shadeColor(mood)} />
        <ellipse cx="11" cy="10" rx="9" ry="7" fill={lightColor(mood)} />
      </g>
      <g
        className="stroke-sage-950"
        fill="none"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {mood === 1 && (
          <>
            <path d="M8.5 10.5l5 2.2M23.5 10.5l-5 2.2" />
            <path d="M10.5 23l2.2-2.4 2.3 2.4 2.3-2.4 2.2 2.4" />
          </>
        )}
        {mood === 2 && (
          <>
            <path d="M8.8 11.4l4-1M23.2 11.4l-4-1" />
            <path d="M10.8 23.2c2.6-3 7.8-3 10.4-.1" />
          </>
        )}
        {mood === 3 && <path d="M11 21.8c3.2.5 6.4.2 10-.5" />}
        {mood === 4 && <path d="M10.6 20.4c2.8 3.2 8 3.3 10.9.1" />}
        {mood === 5 && (
          <>
            <path d="M8.8 13.6c.8-2.2 3.2-2.2 4 0M19.2 13.6c.8-2.2 3.2-2.2 4 0" />
            <path
              d="M9.4 19.2c4.4.6 8.8.6 13.2 0-.5 4.4-3 6.4-6.6 6.4s-6.1-2-6.6-6.4z"
              className="fill-sage-950"
            />
          </>
        )}
      </g>
      {mood < 5 && (
        <g className="fill-sage-950">
          <ellipse cx="11" cy="15" rx="1.5" ry="1.8" />
          <ellipse cx="21" cy="15" rx="1.5" ry="1.8" />
        </g>
      )}
    </svg>
  )
}

const GAP = "0.25rem"
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

export function SkinRating({
  value,
  onValueChange,
}: {
  value: number | null
  onValueChange: (value: number) => void
}) {
  const index = value === null ? 0 : value - 1

  return (
    <fieldset
      className="relative grid grid-cols-5 rounded-panel border border-white/80 bg-white/55 p-1.5 shadow-soft backdrop-blur-xl sm:max-w-md dark:border-white/10 dark:bg-card/50"
      style={{ gap: GAP }}
    >
      <legend className="sr-only">How is your skin feeling?</legend>

      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-1.5 left-1.5 rounded-panel-inner bg-white dark:bg-sage-900"
        style={{
          width: `calc((100% - 0.75rem - 4 * ${GAP}) / 5)`,
          transform: `translateX(calc(${index} * (100% + ${GAP})))`,
          opacity: value ? 1 : 0,
          boxShadow: value
            ? `inset 0 1px 0 oklch(1 0 0 / 0.9), 0 1px 2px oklch(0.3 0.03 150 / 0.06), 0 10px 24px -10px ${moodColor(value, 0.7, 0.55)}`
            : "none",
          transition: `transform 400ms ${EASE}, box-shadow 400ms ease-out, opacity 200ms ease-out`,
        }}
      />

      {MOODS.map(({ value: v, label }) => {
        const selected = value === v
        return (
          <label
            key={v}
            className="group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-panel-inner pt-2.5 pb-2 text-xs font-medium tracking-wide text-sage-500 transition-colors has-checked:text-sage-900 has-focus-visible:ring-2 has-focus-visible:ring-ring dark:has-checked:text-sage-50"
          >
            <input
              type="radio"
              name="skin-rating"
              value={v}
              checked={selected}
              onChange={() => onValueChange(v)}
              className="sr-only"
            />
            <Face
              mood={v}
              className={cn(
                "size-11 transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                selected
                  ? "scale-108"
                  : "opacity-75 group-hover:scale-104 group-hover:opacity-100"
              )}
            />
            {label}
          </label>
        )
      })}
    </fieldset>
  )
}
