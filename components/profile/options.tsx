"use client"

import { Check, type LucideIcon } from "lucide-react"

import { LineIcon } from "@/components/log/line-icon"
import { GAP, PANEL } from "@/components/log/styles"
import { cn } from "@/lib/utils"

/** A lucide icon, or path data for one of the app's own line icons. */
export type Icon = LucideIcon | string

export interface Option<K extends string> {
  value: K
  label: string
  icon?: Icon
}

export function OptionIcon({ icon }: { icon?: Icon }) {
  if (!icon) return null
  if (typeof icon === "string") return <LineIcon d={icon} />
  const Lucide = icon
  return <Lucide className="size-5 shrink-0" strokeWidth={1.6} aria-hidden />
}

const ROW = cn(
  "relative isolate flex cursor-pointer items-center font-medium text-sage-800 has-checked:text-sage-900 [&_svg]:text-sage-600 has-checked:[&_svg]:text-green-800 has-focus-visible:ring-2 has-focus-visible:ring-ring rounded-panel-inner",
  "before:absolute before:inset-0 before:-z-10 before:rounded-panel-inner before:bg-green-200 before:opacity-0 before:transition-opacity before:duration-300 before:ease-out has-checked:before:opacity-100 [--glow:oklch(0.7_0.13_155/0.55)]",
  "before:shadow-[inset_0_0_10px_3px_oklch(1_0_0/0.75),0_1px_2px_oklch(0.3_0.03_150/0.06),0_10px_24px_-10px_var(--glow)]"
)

/** Big tappable answers: one per row, or wrapping chips with `compact`. */
export function Options<K extends string>({
  name,
  options,
  value,
  onChange,
  multiple = false,
  compact = false,
}: {
  name: string
  options: Option<K>[]
  value: K[]
  onChange: (value: K[]) => void
  multiple?: boolean
  compact?: boolean
}) {
  return (
    <fieldset className={cn(PANEL, "flex sm:max-w-none", compact ? "flex-wrap" : "flex-col")} style={{ gap: GAP }}>
      <legend className="sr-only">{name}</legend>
      {options.map((o) => {
        const checked = value.includes(o.value)
        return (
          <label
            key={o.value}
            className={cn(ROW, compact ? "gap-2 px-3.5 py-2 text-sm" : "min-h-14 gap-3 px-4 py-3 text-base")}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              checked={checked}
              onChange={() =>
                onChange(multiple ? (checked ? value.filter((v) => v !== o.value) : [...value, o.value]) : [o.value])
              }
              className="sr-only"
            />
            <OptionIcon icon={o.icon} />
            <span className="flex-1 text-pretty">{o.label}</span>
            {!compact && (
              <span
                aria-hidden
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                  checked ? "border-green-700 bg-green-700 text-white [&_svg]:text-white!" : "border-sage-400"
                )}
              >
                {checked && <Check className="size-3.5" strokeWidth={3} />}
              </span>
            )}
          </label>
        )
      })}
    </fieldset>
  )
}

export const optionsOf = <K extends string>(labels: Record<K, string>, icons: Partial<Record<K, Icon>> = {}) =>
  (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value], icon: icons[value] }))
