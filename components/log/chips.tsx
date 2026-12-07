"use client"

import { LineIcon } from "@/components/log/line-icon"
import { GAP, PANEL, tone } from "@/components/log/styles"
import { cn } from "@/lib/utils"

/** Multiple choice as wrapping, mood-tinted chips. */
export function Chips({
  name,
  options,
  value,
  onValueChange,
  toneOf,
  iconOf,
  children,
}: {
  name: string
  options: string[]
  value: string[]
  onValueChange: (value: string[]) => void
  /** Mood (1–5) whose hue tints an option when checked. */
  toneOf?: (option: string) => number | undefined
  /** SVG path data for an option's icon. */
  iconOf?: (option: string) => string | undefined
  /** Extra controls that sit after the chips, inside the same panel. */
  children?: React.ReactNode
}) {
  return (
    <fieldset className={cn("flex flex-wrap", PANEL)} style={{ gap: GAP }}>
      <legend className="sr-only">{name}</legend>
      {options.map((option) => {
        const icon = iconOf?.(option)
        return (
          <label
            key={option}
            style={{ ...tone(toneOf?.(option)), transition: "color 300ms" }}
            className={cn(
              "relative isolate flex cursor-pointer items-center gap-2 rounded-panel-inner px-4 py-2.5 text-sm font-medium text-sage-500 has-checked:text-sage-900 has-checked:[&_svg]:text-(color:--ink,var(--neutral-ink)) has-focus-visible:ring-2 has-focus-visible:ring-ring",
              // Fill and glow are painted once on ::before; checking only fades its opacity.
              "before:absolute before:inset-0 before:-z-10 before:rounded-panel-inner before:bg-(--tone,var(--neutral)) before:opacity-0 before:transition-opacity before:delay-150 before:duration-450 before:ease-out has-checked:before:opacity-100",
              "before:shadow-[inset_0_0_10px_3px_oklch(1_0_0/0.75),0_1px_2px_oklch(0.3_0.03_150/0.06),0_10px_24px_-10px_var(--glow,var(--neutral-glow))]"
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
      {children}
    </fieldset>
  )
}
