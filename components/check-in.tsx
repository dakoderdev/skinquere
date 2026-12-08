"use client"

import { AddProduct } from "@/components/log/add-product"
import { Chips } from "@/components/log/chips"
import { Question } from "@/components/log/question"
import { Segmented } from "@/components/log/segmented"
import { PANEL } from "@/components/log/styles"
import { Textarea } from "@/components/ui/textarea"
import { NO_PRODUCTS, type Area, type DayEvent, type Outside, type Level, type Log, type Product, type Reaction, type Sunscreen } from "@/lib/db"
import { cn } from "@/lib/utils"

// The log stores the keys; only these labels change if the wording does.
export const LEVELS: Record<Level, string> = { none: "None", some: "A bit", lots: "A lot" }
export const AREAS: Record<Area, string> = {
  forehead: "Forehead",
  nose: "Nose",
  outerEyes: "Outer eyes",
  cheeks: "Cheeks",
  chin: "Chin",
  other: "Other",
}
const OUTSIDE: Record<Outside, string> = { stayedIn: "Stayed in", some: "A bit", lots: "A lot" }
const SUNSCREEN: Record<Sunscreen, string> = { yes: "Yes", no: "No" }
export const REACTIONS: Record<Reaction, string> = {
  stinging: "Stinging",
  itching: "Itching",
  newPimple: "New pimple",
  flaking: "Flaking",
  puffiness: "Puffiness",
  other: "Other",
}
export const EVENTS: Record<DayEvent, string> = {
  picked: "Picked or touched",
  sleptBadly: "Slept badly",
  newMedication: "New medication",
}
const { other: OTHER_REACTION, ...SYMPTOMS } = REACTIONS
const NOTICED = ["Nothing", ...Object.values(SYMPTOMS), ...Object.values(EVENTS), OTHER_REACTION]

const PERSISTENT_REDNESS_DAYS = 10

const labelOf = <K extends string>(map: Record<K, string>, key: K | null) =>
  key === null ? null : map[key]
const keyOf = <K extends string>(map: Record<K, string>, label: string) =>
  (Object.keys(map) as K[]).find((k) => map[k] === label)!
const keysOf = <K extends string>(map: Record<K, string>, labels: string[]) =>
  labels.filter((label) => Object.values(map).includes(label)).map((label) => keyOf(map, label))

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
  Flaking: 1,
  Puffiness: 1,
}
const toneOf = (option: string) => TONES[option]

export const ICONS: Record<string, string> = {
  Nothing: "M4 15.5c4.5-4.7 11.5-4.7 16 0",
  Stinging: "M13.5 3 7.5 13h4.5l-1.5 8 6-10.5h-4.5z",
  Itching: "M4 8.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 13.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 18.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0",
  "New pimple": "M4.5 20c.8-6 3.4-9 7.5-9s6.7 3 7.5 9M12 3.5V6M6.8 5.6l1.4 1.9M17.2 5.6l-1.4 1.9",
  Flaking: "M4 8l4-2 3 3-4 2zM13 5l5 1-1 4-4-1zM9 15l4-1 2 4-5 1zM17 13l3 2-2 3",
  Puffiness: "M4 10c4.5-4 11.5-4 16 0M4 10c4.5 3 11.5 3 16 0M5.5 15c4 3.5 9 3.5 13 0",
  "Picked or touched": "M9 14V5.5a1.5 1.5 0 0 1 3 0V11l5 1.2a2 2 0 0 1 1.5 2.2L18 20h-7.5L6 15.5a1.6 1.6 0 0 1 2.3-2.2z",
  "Slept badly": "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  "New medication": "M10.5 20a4.6 4.6 0 0 1-6.5-6.5L13.5 4a4.6 4.6 0 0 1 6.5 6.5zM8.8 8.8l6.4 6.4",
}
const iconOf = (option: string) => ICONS[option]

export const answeredSteps = (log: Log | undefined) => [
  log?.rating != null,
  log?.dryness === "none" || (log?.dryness != null && log.drynessAreas.length > 0),
  log?.redness != null,
  log?.outside != null,
  log?.sunscreen != null,
  true, // Products start ticked from the last entry, so they never hold up the next question.
  log?.reactions != null,
]

export const isComplete = (log: Log | undefined) => answeredSteps(log).every(Boolean)

export function CheckIn({
  log,
  products,
  rednessDays,
  onChange,
  onAddProduct,
}: {
  log: Log | undefined
  products: Product[]
  rednessDays: number
  onChange: (patch: Partial<Omit<Log, "date">>) => void
  onAddProduct: (id: string) => void
}) {
  const dryness = labelOf(LEVELS, log?.dryness ?? null)
  const ids = log?.productIds ?? []
  const usedProducts = products.filter((p) => ids.includes(p.id))
  const used = [
    ...(ids.includes(NO_PRODUCTS) ? ["None"] : []),
    ...usedProducts.map((p) => p.name),
  ]
  const noticed = [
    ...(log?.reactions ?? []).map((r) => REACTIONS[r]),
    ...(log?.events ?? []).map((e) => EVENTS[e]),
  ]
  const stingsOrItches = log?.reactions?.some((r) => r === "stinging" || r === "itching")
  const culprits = log?.reactionProductIds

  // Each question opens once the one before it (rating first, follow-ups included) is fully answered.
  const answered = answeredSteps(log)
  const reached = [
    log?.rating != null,
    log?.dryness != null,
    log?.redness != null,
    log?.outside != null,
    log?.sunscreen != null,
    false, // Pre-ticked products aren't a sign the day got this far.
    log?.reactions != null,
    !!log?.note,
  ]
  const shown = (index: number) =>
    answered.slice(0, index).every(Boolean) || reached.slice(index).some(Boolean)

  return (
    <>
      {shown(1) && <Question title="Any tightness or dryness?">
        <Segmented
          name="Dryness"
          options={Object.values(LEVELS)}
          value={dryness}
          onValueChange={(label) => {
            const next = keyOf(LEVELS, label)
            onChange({ dryness: next, ...(next === "none" && { drynessAreas: [] }) })
          }}
          toneOf={toneOf}
        />
        {dryness && dryness !== "None" && (
          <Chips
            name="Where"
            options={Object.values(AREAS)}
            value={(log?.drynessAreas ?? []).map((a) => AREAS[a])}
            onValueChange={(labels) => onChange({ drynessAreas: keysOf(AREAS, labels) })}
            toneOf={() => TONES[dryness]}
          />
        )}
      </Question>}

      {shown(2) && <Question title="Any redness?">
        <Segmented
          name="Redness"
          options={Object.values(LEVELS)}
          value={labelOf(LEVELS, log?.redness ?? null)}
          onValueChange={(label) => onChange({ redness: keyOf(LEVELS, label) })}
          toneOf={toneOf}
        />
        {rednessDays >= PERSISTENT_REDNESS_DAYS && (
          <p className="text-sm text-sage-600 animate-in fade-in duration-500 motion-reduce:animate-none">
            You&apos;ve logged redness on {rednessDays} of the last 14 days. Redness that stays can be a
            sign of rosacea, so it&apos;s worth having a doctor or dermatologist look.{" "}
            <a href="https://www.nhs.uk/conditions/rosacea/" target="_blank" rel="noreferrer" className="underline">
              (NHS)
            </a>
          </p>
        )}
      </Question>}

      {shown(3) && <Question title="Time outside today?">
        <Segmented
          name="Outside"
          options={Object.values(OUTSIDE)}
          value={labelOf(OUTSIDE, log?.outside ?? null)}
          onValueChange={(label) => onChange({ outside: keyOf(OUTSIDE, label) })}
        />
      </Question>}

      {shown(4) && <Question title="Sunscreen today?">
        <Segmented
          name="Sunscreen"
          options={Object.values(SUNSCREEN)}
          value={labelOf(SUNSCREEN, log?.sunscreen ?? null)}
          onValueChange={(label) => onChange({ sunscreen: keyOf(SUNSCREEN, label) })}
          toneOf={toneOf}
        />
        {log?.outside === "stayedIn" && log.sunscreen === "no" && (
          <p className="text-sm text-sage-600 animate-in fade-in duration-500 motion-reduce:animate-none">
            Window glass stops most of the rays that burn, but not the UVA ones that age skin. So if you care about that, and you sat near a window or drove, applying sunscreen is still a good idea.
            (Skin Cancer Foundation, AAD)
          </p>
        )}
      </Question>}

      {shown(5) && <Question title="What did you use?">
        <Chips
          name="Products"
          options={["None", ...products.map((p) => p.name)]}
          value={used}
          onValueChange={(next) => {
            // "None" and the rest rule each other out, whichever was tapped last wins.
            const productIds =
              next.at(-1) === "None"
                ? [NO_PRODUCTS]
                : products.filter((p) => next.includes(p.name)).map((p) => p.id)
            const stillUsed = culprits?.filter((id) => productIds.includes(id))
            onChange({
              productIds,
              ...(culprits?.length && { reactionProductIds: stillUsed?.length ? stillUsed : null }),
            })
          }}
          toneOf={toneOf}
        >
          <AddProduct onAdd={onAddProduct} />
        </Chips>
      </Question>}

      {shown(6) && <Question title="Anything new or reacting?">
        <Chips
          name="Reactions"
          options={NOTICED}
          value={noticed.length ? noticed : log?.reactions ? ["Nothing"] : []}
          onValueChange={(next) => {
            if (!next.length) {
              return onChange({ reactions: null, events: null, reactionProductIds: null })
            }
            const picked = next.at(-1) === "Nothing" ? [] : next
            const reactions = keysOf(REACTIONS, picked)
            onChange({
              reactions,
              events: keysOf(EVENTS, picked),
              ...(!reactions.some((r) => r === "stinging" || r === "itching") && {
                reactionProductIds: null,
              }),
            })
          }}
          toneOf={toneOf}
          iconOf={iconOf}
        />
        {stingsOrItches && usedProducts.length > 0 && (
          <>
            <p className="text-sm text-sage-600">Right after applying something?</p>
            <Chips
              name="Applied before the reaction"
              options={["No", ...usedProducts.map((p) => p.name)]}
              value={
                culprits?.length
                  ? usedProducts.filter((p) => culprits.includes(p.id)).map((p) => p.name)
                  : culprits
                    ? ["No"]
                    : []
              }
              onValueChange={(next) =>
                onChange({
                  reactionProductIds: !next.length
                    ? null
                    : next.at(-1) === "No"
                      ? []
                      : usedProducts.filter((p) => next.includes(p.name)).map((p) => p.id),
                })
              }
              toneOf={(option) => (option === "No" ? 5 : 1)}
            />
          </>
        )}
      </Question>}

      {shown(7) && <Question title="Anything to note?">
        <Textarea
          aria-label="Note"
          defaultValue={log?.note ?? ""}
          onChange={(e) => onChange({ note: e.target.value })}
          placeholder="Optional"
          className={cn(PANEL, "min-h-24 px-4 py-3")}
        />
      </Question>}
    </>
  )
}
