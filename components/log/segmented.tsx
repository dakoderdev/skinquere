"use client"

import { EASE, FILL_IN, GAP, GLOW, PANEL, TONED_BG, tone } from "@/components/log/styles"
import { cn } from "@/lib/utils"

/** Single choice with a sliding, mood-tinted thumb. */
export function Segmented({
  name,
  options,
  value,
  onValueChange,
  toneOf,
}: {
  name: string
  options: string[]
  value: string | null
  onValueChange: (value: string) => void
  /** Mood (1–5) whose hue tints the selected option. */
  toneOf?: (option: string) => number | undefined
}) {
  const index = value === null ? 0 : options.indexOf(value)
  const n = options.length

  return (
    <fieldset
      className={cn("relative grid", PANEL)}
      style={{ gap: GAP, gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
    >
      <legend className="sr-only">{name}</legend>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-1.5 left-1.5 rounded-panel-inner",
          TONED_BG,
          GLOW
        )}
        style={{
          ...tone(value ? toneOf?.(value) : undefined),
          width: `calc((100% - 0.75rem - ${n - 1} * ${GAP}) / ${n})`,
          transform: `translateX(calc(${index} * (100% + ${GAP})))`,
          opacity: value ? 1 : 0,
          transition: `transform 400ms ${EASE}, ${FILL_IN}, opacity 200ms ease-out`,
        }}
      />
      {options.map((option) => (
        <label
          key={option}
          className="relative flex cursor-pointer items-center justify-center rounded-panel-inner py-3 text-sm font-medium text-sage-500 transition-colors has-checked:text-sage-900 has-focus-visible:ring-2 has-focus-visible:ring-ring"
        >
          <input
            type="radio"
            name={name}
            checked={value === option}
            onChange={() => onValueChange(option)}
            className="sr-only"
          />
          {option}
        </label>
      ))}
    </fieldset>
  )
}
