"use client"

import { LineIcon } from "@/components/log/line-icon"
import { FILL_IN, GAP, PANEL, tone } from "@/components/log/styles"
import { cn } from "@/lib/utils"

/** Multiple choice as wrapping, mood-tinted chips. */
export function Chips({
  name,
  options,
  value,
  onValueChange,
  toneOf,
  iconOf,
}: {
  name: string
  options: string[]
  value: string[]
  onValueChange: (value: string[]) => void
  /** Mood (1–5) whose hue tints an option when checked. */
  toneOf?: (option: string) => number | undefined
  /** SVG path data for an option's icon. */
  iconOf?: (option: string) => string | undefined
}) {
  return (
    <fieldset className={cn("flex flex-wrap", PANEL)} style={{ gap: GAP }}>
      <legend className="sr-only">{name}</legend>
      {options.map((option) => {
        const icon = iconOf?.(option)
        return (
          <label
            key={option}
            style={{ ...tone(toneOf?.(option)), transition: `color 300ms, ${FILL_IN}` }}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-panel-inner px-4 py-2.5 text-sm font-medium text-sage-500 has-checked:text-sage-900 has-checked:[&_svg]:text-(color:--ink,var(--neutral-ink)) has-focus-visible:ring-2 has-focus-visible:ring-ring",
              "has-checked:bg-(--tone,var(--neutral))",
              "has-checked:shadow-[inset_0_0_10px_3px_oklch(1_0_0/0.75),0_1px_2px_oklch(0.3_0.03_150/0.06),0_10px_24px_-10px_var(--glow,var(--neutral-glow))]"
            )}
          >
            <input
              type="checkbox"
              checked={value.includes(option)}
              onChange={(e) =>
                onValueChange(
                  e.target.checked ? [...value, option] : value.filter((v) => v !== option)
                )
              }
              className="sr-only"
            />
            {icon && <LineIcon d={icon} />}
            {option}
          </label>
        )
      })}
    </fieldset>
  )
}
