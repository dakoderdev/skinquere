"use client"

import { useState } from "react"

import { moodColor } from "@/components/skin-rating"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

const PANEL =
  "rounded-panel border border-white/80 bg-white/55 p-1.5 shadow-soft backdrop-blur-xl sm:max-w-md dark:border-white/10 dark:bg-card/50"
const GAP = "0.25rem"
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

const LEVELS = ["None", "A bit", "A lot"]
const AREAS = ["Nose", "Outer eyes", "Cheeks"]
const SUNSCREEN = ["Yes", "No", "Stayed in"]
// Placeholder list until products come from the profile.
const PRODUCTS = ["Madeca cream", "Sunscreen", "Thermal spray"]
const REACTIONS = ["Stinging", "Itching", "New pimple"]

// Answers borrow the rating's mood hues: calm reads Great green, "a bit" Bad amber, the rest Rough coral.
const TONES: Record<string, number> = {
  None: 5,
  Yes: 5,
  Nothing: 5,
  "A bit": 2,
  "A lot": 1,
  No: 1,
  Stinging: 1,
  Itching: 1,
  "New pimple": 1,
}

const tone = (mood?: number) =>
  (mood
    ? {
        "--tone": moodColor(mood, 0.91),
        "--tone-dark": moodColor(mood, 0.42),
        "--glow": moodColor(mood, 0.7, 0.55),
        "--ink": moodColor(mood, 0.4),
      }
    : {}) as React.CSSProperties

const TONED_BG = "bg-(--tone,var(--color-sage-200)) dark:bg-(--tone-dark,var(--color-sage-900))"
// Saturated fill lit by a soft white glow on the inside edge; the colour lands just after the move.
const GLOW =
  "shadow-[inset_0_0_10px_3px_oklch(1_0_0/0.8),0_1px_2px_oklch(0.3_0.03_150/0.06),0_10px_24px_-10px_var(--glow,oklch(0.3_0.03_150/0.15))] dark:shadow-[inset_0_0_10px_2px_oklch(1_0_0/0.12)]"
const FILL_IN = "background-color 450ms ease-out 150ms, box-shadow 450ms ease-out 150ms"

const ICONS: Record<string, string> = {
  Nothing: "M4 15.5c4.5-4.7 11.5-4.7 16 0",
  Stinging: "M13.5 3 7.5 13h4.5l-1.5 8 6-10.5h-4.5z",
  Itching: "M4 8.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 13.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 18.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0",
  "New pimple": "M4.5 20c.8-6 3.4-9 7.5-9s6.7 3 7.5 9M12 3.5V6M6.8 5.6l1.4 1.9M17.2 5.6l-1.4 1.9",
}

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

function Segmented({
  name,
  options,
  value,
  onValueChange,
  toneOf = (o) => TONES[o],
}: {
  name: string
  options: string[]
  value: string | null
  onValueChange: (value: string) => void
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
          ...tone(value ? toneOf(value) : undefined),
          width: `calc((100% - 0.75rem - ${n - 1} * ${GAP}) / ${n})`,
          transform: `translateX(calc(${index} * (100% + ${GAP})))`,
          opacity: value ? 1 : 0,
          transition: `transform 400ms ${EASE}, ${FILL_IN}, opacity 200ms ease-out`,
        }}
      />
      {options.map((option) => (
        <label
          key={option}
          className="relative flex cursor-pointer items-center justify-center rounded-panel-inner py-3 text-sm font-medium text-sage-500 transition-colors has-checked:text-sage-900 has-focus-visible:ring-2 has-focus-visible:ring-ring dark:has-checked:text-sage-50"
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

function Chips({
  name,
  options,
  value,
  onValueChange,
  toneOf = (o) => TONES[o],
}: {
  name: string
  options: string[]
  value: string[]
  onValueChange: (value: string[]) => void
  toneOf?: (option: string) => number | undefined
}) {
  return (
    <fieldset className={cn("flex flex-wrap", PANEL)} style={{ gap: GAP }}>
      <legend className="sr-only">{name}</legend>
      {options.map((option) => (
        <label
          key={option}
          style={{ ...tone(toneOf(option)), transition: `color 300ms, ${FILL_IN}` }}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-panel-inner px-4 py-2.5 text-sm font-medium text-sage-500 has-checked:text-sage-900 has-checked:[&_svg]:text-(color:--ink,currentColor) has-focus-visible:ring-2 has-focus-visible:ring-ring dark:has-checked:text-sage-50 dark:has-checked:[&_svg]:text-current",
            "has-checked:bg-(--tone,var(--color-sage-200)) dark:has-checked:bg-(--tone-dark,var(--color-sage-900))",
            "has-checked:shadow-[inset_0_0_10px_3px_oklch(1_0_0/0.75),0_1px_2px_oklch(0.3_0.03_150/0.06),0_10px_24px_-10px_var(--glow,oklch(0.3_0.03_150/0.15))] dark:has-checked:shadow-[inset_0_0_10px_2px_oklch(1_0_0/0.12)]"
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
          {ICONS[option] && <Icon d={ICONS[option]} />}
          {option}
        </label>
      ))}
    </fieldset>
  )
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-medium text-sage-700">{title}</h2>
      {children}
    </div>
  )
}

export function CheckIn() {
  const [dryness, setDryness] = useState<string | null>(null)
  const [areas, setAreas] = useState<string[]>([])
  const [redness, setRedness] = useState<string | null>(null)
  const [outside, setOutside] = useState(false)
  const [sunscreen, setSunscreen] = useState<string | null>(null)
  // TODO: preselect from the last log instead of everything.
  const [products, setProducts] = useState<string[]>(PRODUCTS)
  const [reactions, setReactions] = useState<string[]>([])

  return (
    <>
      <Question title="Any tightness or dryness?">
        <Segmented name="Dryness" options={LEVELS} value={dryness} onValueChange={setDryness} />
        {dryness && dryness !== "None" && (
          <Chips
            name="Where"
            options={AREAS}
            value={areas}
            onValueChange={setAreas}
            toneOf={() => TONES[dryness]}
          />
        )}
      </Question>

      <Question title="Any redness?">
        <Segmented name="Redness" options={LEVELS} value={redness} onValueChange={setRedness} />
        <label className="flex cursor-pointer justify-center items-center gap-3 text-sm font-medium text-sage-600">
          <Switch checked={outside} onCheckedChange={setOutside} />
          Spent a lot of time outside
        </label>
      </Question>

      <Question title="Sunscreen today?">
        <Segmented
          name="Sunscreen"
          options={SUNSCREEN}
          value={sunscreen}
          onValueChange={setSunscreen}
        />
      </Question>

      <Question title="What did you use?">
        <Chips name="Products" options={PRODUCTS} value={products} onValueChange={setProducts} />
      </Question>

      <Question title="Anything new or reacting?">
        <Chips
          name="Reactions"
          options={["Nothing", ...REACTIONS]}
          value={reactions.length ? reactions : ["Nothing"]}
          onValueChange={(next) =>
            setReactions(next.at(-1) === "Nothing" ? [] : next.filter((r) => r !== "Nothing"))
          }
        />
      </Question>
    </>
  )
}
