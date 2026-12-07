"use client"

import { Chips } from "@/components/log/chips"
import { Question } from "@/components/log/question"
import { Segmented } from "@/components/log/segmented"
import { NO_PRODUCTS, OTHER_PRODUCT, type Area, type Outside, type Level, type Log, type Product, type Reaction, type Sunscreen } from "@/lib/db"

// The log stores the keys; only these labels change if the wording does.
const LEVELS: Record<Level, string> = { none: "None", some: "A bit", lots: "A lot" }
const AREAS: Record<Area, string> = {
  nose: "Nose",
  outerEyes: "Outer eyes",
  cheeks: "Cheeks",
  other: "Other",
}
const OUTSIDE: Record<Outside, string> = { stayedIn: "Stayed in", some: "A bit", lots: "A lot" }
const SUNSCREEN: Record<Sunscreen, string> = { yes: "Yes", no: "No" }
const REACTIONS: Record<Reaction, string> = {
  stinging: "Stinging",
  itching: "Itching",
  newPimple: "New pimple",
  flaking: "Flaking",
  puffiness: "Puffiness",
  other: "Other",
}

const labelOf = <K extends string>(map: Record<K, string>, key: K | null) =>
  key === null ? null : map[key]
const keyOf = <K extends string>(map: Record<K, string>, label: string) =>
  (Object.keys(map) as K[]).find((k) => map[k] === label)!
const keysOf = <K extends string>(map: Record<K, string>, labels: string[]) =>
  labels.map((label) => keyOf(map, label))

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

const ICONS: Record<string, string> = {
  Nothing: "M4 15.5c4.5-4.7 11.5-4.7 16 0",
  Stinging: "M13.5 3 7.5 13h4.5l-1.5 8 6-10.5h-4.5z",
  Itching: "M4 8.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 13.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 18.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0",
  "New pimple": "M4.5 20c.8-6 3.4-9 7.5-9s6.7 3 7.5 9M12 3.5V6M6.8 5.6l1.4 1.9M17.2 5.6l-1.4 1.9",
  Flaking: "M4 8l4-2 3 3-4 2zM13 5l5 1-1 4-4-1zM9 15l4-1 2 4-5 1zM17 13l3 2-2 3",
  Puffiness: "M4 10c4.5-4 11.5-4 16 0M4 10c4.5 3 11.5 3 16 0M5.5 15c4 3.5 9 3.5 13 0",
}
const iconOf = (option: string) => ICONS[option]

export function CheckIn({
  log,
  products,
  onChange,
}: {
  log: Log | undefined
  products: Product[]
  onChange: (patch: Partial<Omit<Log, "date">>) => void
}) {
  const dryness = labelOf(LEVELS, log?.dryness ?? null)
  const ids = log?.productIds ?? []
  const used = [
    ...(ids.includes(NO_PRODUCTS) ? ["None"] : []),
    ...products.filter((p) => ids.includes(p.id)).map((p) => p.name),
    ...(ids.includes(OTHER_PRODUCT) ? ["Other"] : []),
  ]
  const reactions = (log?.reactions ?? []).map((r) => REACTIONS[r])

  // Each question opens once the one before it (starting with the skin rating) is fully answered,
  // follow-ups included, so the form never arrives all at once.
  const answered = [
    log?.rating != null,
    log?.dryness === "none" || (log?.dryness != null && log.drynessAreas.length > 0),
    log?.redness != null,
    log?.outside != null,
    log?.sunscreen != null,
    true, // Products start ticked from the last entry, so they never hold up the last question.
  ]
  const shown = (index: number) => answered.slice(0, index).every(Boolean)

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
          options={["None", ...products.map((p) => p.name), "Other"]}
          value={used}
          onValueChange={(next) => {
            // "None" and the rest rule each other out, whichever was tapped last wins.
            if (next.at(-1) === "None") return onChange({ productIds: [NO_PRODUCTS] })
            const names = next.filter((n) => n !== "None")
            onChange({
              productIds: [
                ...products.filter((p) => names.includes(p.name)).map((p) => p.id),
                ...(names.includes("Other") ? [OTHER_PRODUCT] : []),
              ],
            })
          }}
          toneOf={toneOf}
        />
      </Question>}

      {shown(6) && <Question title="Anything new or reacting?">
        <Chips
          name="Reactions"
          options={["Nothing", ...Object.values(REACTIONS)]}
          value={reactions.length ? reactions : ["Nothing"]}
          onValueChange={(next) =>
            onChange({
              reactions:
                next.at(-1) === "Nothing"
                  ? []
                  : keysOf(REACTIONS, next.filter((r) => r !== "Nothing")),
            })
          }
          toneOf={toneOf}
          iconOf={iconOf}
        />
      </Question>}
    </>
  )
}
