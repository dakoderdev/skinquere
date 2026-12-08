"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { PANEL } from "@/components/log/styles"
import { SYMPTOM_ICONS } from "@/components/profile/icons"
import { Options, optionsOf } from "@/components/profile/options"
import { Button } from "@/components/ui/button"
import { useProducts } from "@/hooks/use-products"
import type { Active, Caution, Symptom } from "@/lib/db"
import { ACTIVES, SYMPTOMS } from "@/lib/profile"
import { cn } from "@/lib/utils"

const SYMPTOM_OPTIONS = optionsOf(SYMPTOMS, SYMPTOM_ICONS)

/** "active:<id>" or "product:<id>", so a picked thing is never typed by hand. */
export const cautionKey = (c: Pick<Caution, "activeId" | "productId">) =>
  c.activeId ? `active:${c.activeId}` : c.productId ? `product:${c.productId}` : undefined

export function toCaution(key: string, label: string, symptoms: Symptom[]): Caution {
  const [kind, id] = key.split(/:(.*)/)
  return {
    ingredient: label,
    origin: "mine",
    symptoms,
    ...(kind === "active" ? { activeId: id as Active } : { productId: id }),
  }
}

export interface Pickable {
  key: string
  label: string
}

/** Every listed active, then the person's own products. */
export function usePickables(): Pickable[] {
  const products = useProducts() ?? []
  return [
    ...(Object.keys(ACTIVES) as Active[]).map((a) => ({ key: `active:${a}`, label: ACTIVES[a] })),
    ...products.map((p) => ({ key: `product:${p.id}`, label: p.brand ? `${p.brand} ${p.name}` : p.name })),
  ]
}

/** One row per thing, each with what it did. No symptoms picked means it didn't react. */
export function ReactionRows({
  items,
  value,
  onChange,
}: {
  items: Pickable[]
  value: Record<string, Symptom[]>
  onChange: (value: Record<string, Symptom[]>) => void
}) {
  return (
    <ul className="flex flex-col gap-5">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-2">
          <span className="font-medium text-sage-900">{item.label}</span>
          <Options
            name={`What ${item.label} did`}
            options={SYMPTOM_OPTIONS}
            value={value[item.key] ?? []}
            onChange={(symptoms) => onChange({ ...value, [item.key]: symptoms })}
            multiple
            compact
          />
        </li>
      ))}
    </ul>
  )
}

/** Adds something that reacted, picked from a list rather than typed. */
export function CautionPicker({ exclude, onAdd }: { exclude: string[]; onAdd: (caution: Caution) => void }) {
  const items = usePickables().filter((i) => !exclude.includes(i.key))
  const [picked, setPicked] = useState<string>()
  const [symptoms, setSymptoms] = useState<Symptom[]>([])
  const item = items.find((i) => i.key === picked)

  return (
    <div className={cn(PANEL, "flex flex-col gap-4 bg-white/40 p-4 sm:max-w-none")}>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-sage-900">What was it?</span>
        <Options
          name="What reacted"
          options={items.map((i) => ({ value: i.key, label: i.label }))}
          value={picked ? [picked] : []}
          onChange={([key]) => setPicked(key)}
          compact
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-sage-900">What did it do?</span>
        <Options name="What it did" options={SYMPTOM_OPTIONS} value={symptoms} onChange={setSymptoms} multiple compact />
      </div>
      <Button
        type="button"
        variant="outline"
        className="self-start border-sage-400"
        disabled={!item || !symptoms.length}
        onClick={() => item && onAdd(toCaution(item.key, item.label, symptoms))}
      >
        <Plus data-icon="inline-start" />
        Add
      </Button>
    </div>
  )
}

export function CautionText({ caution }: { caution: Caution }) {
  const detail = [caution.symptoms?.map((s) => SYMPTOMS[s]).join(", ") || caution.happened, caution.when]
    .filter(Boolean)
    .join(" · ")
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="font-medium text-sage-900">{caution.ingredient}</span>
      {detail && <span className="text-sm text-sage-700">{detail}</span>}
    </span>
  )
}
