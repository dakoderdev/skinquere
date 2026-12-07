"use client"

import { useState } from "react"

import { Chips } from "@/components/log/chips"
import { Question } from "@/components/log/question"
import { Segmented } from "@/components/log/segmented"
import { Switch } from "@/components/ui/switch"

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
const toneOf = (option: string) => TONES[option]

const ICONS: Record<string, string> = {
  Nothing: "M4 15.5c4.5-4.7 11.5-4.7 16 0",
  Stinging: "M13.5 3 7.5 13h4.5l-1.5 8 6-10.5h-4.5z",
  Itching: "M4 8.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 13.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0M4 18.5c1.6-1.6 3.2-1.6 4.8 0s3.2 1.6 4.8 0 3.2-1.6 4.8 0",
  "New pimple": "M4.5 20c.8-6 3.4-9 7.5-9s6.7 3 7.5 9M12 3.5V6M6.8 5.6l1.4 1.9M17.2 5.6l-1.4 1.9",
}
const iconOf = (option: string) => ICONS[option]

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
        <Segmented
          name="Dryness"
          options={LEVELS}
          value={dryness}
          onValueChange={setDryness}
          toneOf={toneOf}
        />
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
        <Segmented
          name="Redness"
          options={LEVELS}
          value={redness}
          onValueChange={setRedness}
          toneOf={toneOf}
        />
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
          toneOf={toneOf}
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
          toneOf={toneOf}
          iconOf={iconOf}
        />
      </Question>
    </>
  )
}
