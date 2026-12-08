"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check } from "lucide-react"

import { PANEL } from "@/components/log/styles"
import { cautionKey, ReactionRows, toCaution, usePickables } from "@/components/profile/caution-form"
import { CONCERN_ICONS, SENSITIVITY_ICONS, SKIN_TYPE_ICONS } from "@/components/profile/icons"
import { Options, optionsOf } from "@/components/profile/options"
import { SuggestionText } from "@/components/profile/suggestion-text"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useProfile } from "@/hooks/use-profile"
import type { Active, Concern, Profile, Sensitivity, SkinType, Symptom } from "@/lib/db"
import {
  ACTIVES,
  CONCERNS,
  EMPTY_PROFILE,
  finishSetup,
  fromSuggestion,
  known,
  SENSITIVITY,
  SKIN_TYPES,
  suggestionsFor,
} from "@/lib/profile"
import { cn } from "@/lib/utils"

export default function SetupPage() {
  const profile = useProfile()
  if (profile === undefined) return null
  return <Setup initial={profile ?? EMPTY_PROFILE} />
}

const SKIN_TYPE_OPTIONS = optionsOf(SKIN_TYPES, SKIN_TYPE_ICONS)
const SENSITIVITY_OPTIONS = optionsOf(SENSITIVITY, SENSITIVITY_ICONS)
const CONCERN_OPTIONS = optionsOf(CONCERNS, CONCERN_ICONS)
const ACTIVE_OPTIONS = optionsOf(ACTIVES)

interface Step {
  id: string
  title: string
  hint?: string
  answered: boolean
  body: React.ReactNode
}

function Setup({ initial }: { initial: Profile }) {
  const router = useRouter()
  const pickables = usePickables()
  const [step, setStep] = useState(0)
  const [name, setName] = useState(initial.name ?? "")
  const [skinType, setSkinType] = useState<SkinType | undefined>(initial.skinType)
  const [sensitivity, setSensitivity] = useState<Sensitivity | undefined>(initial.sensitivity)
  const [concerns, setConcerns] = useState<Concern[]>(known(CONCERNS, initial.concerns))
  const [tried, setTried] = useState<Active[]>(known(ACTIVES, initial.tried))
  const [kept, setKept] = useState(
    () => new Set(initial.avoid.flatMap((c) => (c.origin === "suggested" && c.suggestionId ? [c.suggestionId] : [])))
  )
  const ownCautions = initial.avoid.filter((c) => c.origin === "mine")
  const [reacted, setReacted] = useState<Record<string, Symptom[]>>(() =>
    Object.fromEntries(ownCautions.flatMap((c) => (cautionKey(c) ? [[cautionKey(c), c.symptoms ?? []]] : [])))
  )
  const advance = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(advance.current), [])

  const suggestions = suggestionsFor(skinType, sensitivity, concerns)
  const triedItems = pickables.filter((p) => tried.some((a) => p.key === `active:${a}`))
  const productItems = pickables.filter((p) => p.key.startsWith("product:"))
  const shown = [...triedItems, ...productItems]

  const finish = async () => {
    const pickableKeys = pickables.map((p) => p.key)
    const untouched = ownCautions.filter((c) => {
      const key = cautionKey(c)
      return !key || !pickableKeys.includes(key)
    })
    await finishSetup({
      ...initial,
      name: name.trim() || undefined,
      skinType,
      sensitivity,
      concerns,
      tried,
      avoid: [
        ...suggestions.filter((s) => kept.has(s.id)).map(fromSuggestion),
        ...untouched,
        ...shown.filter((i) => reacted[i.key]?.length).map((i) => toCaution(i.key, i.label, reacted[i.key])),
      ],
    })
    router.push("/")
  }

  const pickOne = <K extends string>(set: (value: K) => void) => ([value]: K[]) => {
    set(value)
    clearTimeout(advance.current)
    advance.current = setTimeout(() => setStep((s) => s + 1), 280)
  }

  const steps: Step[] = [
    {
      id: "name",
      title: "What should we call you?",
      hint: "Only used to greet you. Leave it empty if you like.",
      answered: !!name.trim(),
      body: (
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setStep(1)}
          aria-label="Name"
          autoFocus
          autoComplete="given-name"
          className={cn(PANEL, "h-14 bg-white px-5 text-xl md:text-xl sm:max-w-none")}
        />
      ),
    },
    {
      id: "skinType",
      title: "What's your skin type?",
      hint: "Shiny only on the forehead, nose and chin? That's combination.",
      answered: !!skinType,
      body: (
        <Options
          name="Skin type"
          options={SKIN_TYPE_OPTIONS}
          value={skinType ? [skinType] : []}
          onChange={pickOne<SkinType>(setSkinType)}
        />
      ),
    },
    {
      id: "sensitivity",
      title: "How often do products bother your skin?",
      hint: "Pick the closest one. You can say which things did it later on.",
      answered: !!sensitivity,
      body: (
        <Options
          name="Sensitivity"
          options={SENSITIVITY_OPTIONS}
          value={sensitivity ? [sensitivity] : []}
          onChange={pickOne<Sensitivity>(setSensitivity)}
        />
      ),
    },
    {
      id: "concerns",
      title: "Anything you want to keep an eye on?",
      hint: "Pick any. It isn't a diagnosis, it only decides the advice you see next.",
      answered: concerns.length > 0,
      body: <Options name="Concerns" options={CONCERN_OPTIONS} value={concerns} onChange={setConcerns} multiple />,
    },
    ...(suggestions.length
      ? [
          {
            id: "suggestions",
            title: "Worth going carefully with",
            hint: "General advice for your answers, not a verdict on your skin. Keep the ones you want products checked against.",
            answered: kept.size > 0,
            body: (
              <ul className={cn(PANEL, "flex flex-col divide-y divide-sage-200 p-0 sm:max-w-none")}>
                {suggestions.map((s) => {
                  const on = kept.has(s.id)
                  return (
                    <li key={s.id} className="flex items-start justify-between gap-4 p-4">
                      <SuggestionText {...s} />
                      <Button
                        type="button"
                        variant={on ? "default" : "outline"}
                        aria-pressed={on}
                        aria-label={`Keep ${s.ingredient}`}
                        className={cn("shrink-0", !on && "border-sage-400")}
                        onClick={() =>
                          setKept((prev) => {
                            const next = new Set(prev)
                            if (on) next.delete(s.id)
                            else next.add(s.id)
                            return next
                          })
                        }
                      >
                        {on && <Check data-icon="inline-start" />}
                        {on ? "Kept" : "Keep"}
                      </Button>
                    </li>
                  )
                })}
              </ul>
            ),
          },
        ]
      : []),
    {
      id: "tried",
      title: "Which of these have you used?",
      hint: "Pick any you've put on your skin, even once.",
      answered: tried.length > 0,
      body: <Options name="Used before" options={ACTIVE_OPTIONS} value={tried} onChange={setTried} multiple />,
    },
    ...(shown.length
      ? [
          {
            id: "reactions",
            title: triedItems.length ? "Did any of them bother your skin?" : "Did any of your products bother your skin?",
            hint: "Tap what happened. Leave a row empty if it was fine.",
            answered: shown.some((i) => reacted[i.key]?.length),
            body: (
              <div className="flex flex-col gap-8">
                {[
                  { title: "Ingredients", items: triedItems },
                  { title: "Your products", items: productItems },
                ]
                  .filter((g) => g.items.length)
                  .map((g, _, groups) => (
                    <section key={g.title} className="flex flex-col gap-4">
                      {groups.length > 1 && <h2 className="text-sm font-medium text-sage-700">{g.title}</h2>}
                      <ReactionRows items={g.items} value={reacted} onChange={setReacted} />
                    </section>
                  ))}
              </div>
            ),
          },
        ]
      : []),
  ]
  const at = Math.min(step, steps.length - 1)
  const current = steps[at]
  const last = at === steps.length - 1
  const back = at > 0 ? () => setStep(at - 1) : initial.setupAt ? () => router.push("/profile") : undefined

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        {back ? (
          <Button type="button" variant="ghost" size="icon" aria-label="Back" onClick={back}>
            <ArrowLeft />
          </Button>
        ) : (
          <span className="size-9" aria-hidden />
        )}
        <div
          role="progressbar"
          aria-label="Setup progress"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={at + 1}
          aria-valuetext={`${at + 1} of ${steps.length}`}
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-sage-200"
        >
          <div
            className="h-full rounded-full bg-green-600 transition-[width] duration-500 ease-out"
            style={{ width: `${((at + 1) / steps.length) * 100}%` }}
          />
        </div>
        <span className="size-9" aria-hidden />
      </header>

      <main className="flex-1 overflow-y-auto">
        <div
          key={current.id}
          className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 pt-6 pb-8 animate-in fade-in slide-in-from-right-4 duration-300 motion-reduce:animate-none"
        >
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-sage-800 text-3xl leading-tight tracking-tight text-balance sm:text-4xl">
              {current.title}
            </h1>
            {current.hint && <p className="text-sage-700 text-base text-pretty">{current.hint}</p>}
          </div>
          {current.body}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-xl px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button
          type="button"
          size="lg"
          variant={current.answered || last ? "default" : "outline"}
          className={cn("h-12 w-full text-base", !current.answered && !last && "border-sage-400")}
          onClick={last ? finish : () => setStep(at + 1)}
        >
          {last ? "Finish" : current.answered ? "Continue" : "Skip"}
        </Button>
      </footer>
    </div>
  )
}
