import Link from "next/link"

import { AREAS, LEVELS, REACTIONS, EVENTS, ICONS, isComplete } from "@/components/check-in"
import { LineIcon } from "@/components/log/line-icon"
import { GLOW, TONED_BG, tone } from "@/components/log/styles"
import { Face, MOODS, moodColor } from "@/components/skin-rating"
import { buttonVariants } from "@/components/ui/button"
import { NO_PRODUCTS, parseDay, type Level, type Log, type Product } from "@/lib/db"
import { cn } from "@/lib/utils"

// Same hues as the log's answers: calm is Great green, "a bit" Bad amber, "a lot" Rough coral.
const LEVEL_TONE: Record<Level, number> = { none: 5, some: 2, lots: 1 }

const CHIP = cn(
  "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-(--ink,var(--neutral-ink))",
  TONED_BG
)

/** What the calendar's popover shows for one day, as the log's own tinted answers, with a way into the entry. */
export function DaySummary({
  date,
  log,
  products,
  firstUse,
}: {
  date: string
  log: Log | undefined
  products: Map<string, Product>
  firstUse: string[]
}) {
  const title = parseDay(date).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
  const complete = isComplete(log)
  const rating = log?.rating ?? null
  const note = log?.note?.trim()

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-3 px-2.5 pt-2 pb-1.5">
        {rating ? (
          <Face mood={rating} className="size-11 shrink-0" />
        ) : (
          <span aria-hidden className="size-11 shrink-0 rounded-full border border-dashed border-sage-300" />
        )}
        <div className="flex min-w-0 flex-col">
          <p className="font-medium text-sage-900">{title}</p>
          <p className="text-sm text-sage-600">
            {!log ? (
              "Nothing logged"
            ) : (
              <>
                <span style={rating ? { color: moodColor(rating, 0.42) } : undefined}>
                  {rating ? MOODS[rating - 1].label : "No rating"}
                </span>
                {!complete && " · not finished"}
              </>
            )}
          </p>
        </div>
      </div>

      {log && <Gauges log={log} />}
      {log?.reactions && <Noticed log={log} products={products} />}
      {log && <Used log={log} products={products} firstUse={firstUse} />}

      {note && (
        <p className="rounded-2xl bg-white/80 px-3 py-2.5 text-sm whitespace-pre-line text-sage-700">
          {note}
        </p>
      )}

      <Link
        href={`/?day=${date}`}
        className={cn(buttonVariants({ size: "lg" }), "mt-1 h-11 w-full rounded-panel-inner")}
      >
        {!log ? "Log this day" : complete ? "Edit this day" : "Finish this day"}
      </Link>
    </div>
  )
}

/** Dryness, redness and sun as small tinted tiles, so the day's state reads by colour first. */
function Gauges({ log }: { log: Log }) {
  const tiles: { name: string; value: string; detail?: string; mood?: number }[] = []

  if (log.dryness) {
    tiles.push({
      name: "Dryness",
      value: LEVELS[log.dryness],
      detail: log.drynessAreas.map((a) => AREAS[a].toLowerCase()).join(", ") || undefined,
      mood: LEVEL_TONE[log.dryness],
    })
  }
  if (log.redness) {
    tiles.push({ name: "Redness", value: LEVELS[log.redness], mood: LEVEL_TONE[log.redness] })
  }
  if (log.outside || log.sunscreen) {
    const out = log.outside && log.outside !== "stayedIn"
    tiles.push({
      name: "Sun",
      value: !log.outside ? "—" : out ? (log.outside === "lots" ? "Out a lot" : "Out a bit") : "Stayed in",
      detail: log.sunscreen ? (log.sunscreen === "yes" ? "sunscreen on" : "no sunscreen") : undefined,
      // Out without sunscreen is the one sun answer worth flagging; staying in without it is neither.
      mood: log.sunscreen === "yes" ? 5 : out && log.sunscreen === "no" ? 1 : undefined,
    })
  }
  if (!tiles.length) return null

  return (
    <div className="grid grid-cols-3 gap-1">
      {tiles.map(({ name, value, detail, mood }) => (
        <div
          key={name}
          style={tone(mood)}
          className={cn("flex min-w-0 flex-col rounded-2xl px-3 py-2 text-(--ink,var(--neutral-ink))", TONED_BG, GLOW)}
        >
          <span className="text-[0.6875rem] font-medium opacity-70">{name}</span>
          <span className="text-sm font-semibold">{value}</span>
          {detail && <span className="text-[0.6875rem] leading-snug">{detail}</span>}
        </div>
      ))}
    </div>
  )
}

function Noticed({ log, products }: { log: Log; products: Map<string, Product> }) {
  const culprits = (log.reactionProductIds ?? []).flatMap((id) => products.get(id)?.name ?? [])
  const items = [
    ...(log.reactions ?? []).map((r) => ({
      label: REACTIONS[r],
      mood: 1,
      after: (r === "stinging" || r === "itching") && culprits.length ? culprits.join(", ") : null,
    })),
    ...(log.events ?? []).map((e) => ({ label: EVENTS[e], mood: undefined, after: null })),
  ]

  return (
    <Section name="Noticed">
      {items.length ? (
        items.map(({ label, mood, after }) => (
          <li key={label} style={tone(mood)} className={CHIP}>
            {ICONS[label] && <LineIcon d={ICONS[label]} className="size-4" />}
            {label}
            {after && <span className="font-normal opacity-75">after {after}</span>}
          </li>
        ))
      ) : (
        <li style={tone(5)} className={CHIP}>
          <LineIcon d={ICONS.Nothing} className="size-4" />
          Nothing
        </li>
      )}
    </Section>
  )
}

function Used({
  log,
  products,
  firstUse,
}: {
  log: Log
  products: Map<string, Product>
  firstUse: string[]
}) {
  const used = log.productIds.filter((id) => products.has(id))
  if (!used.length && !log.productIds.includes(NO_PRODUCTS)) return null

  return (
    <Section name="Used">
      {used.length ? (
        used.map((id) =>
          firstUse.includes(id) ? (
            // A first use wears the violet of the calendar's dot.
            <li key={id} className={CHIP}>
              {products.get(id)!.name}
              <span className="font-normal opacity-75">first time</span>
            </li>
          ) : (
            <li key={id} className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-sage-700">
              {products.get(id)!.name}
            </li>
          )
        )
      ) : (
        <li className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-sage-600">Nothing</li>
      )}
    </Section>
  )
}

function Section({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 px-1 pt-1.5">
      <h3 className="px-1.5 text-[0.6875rem] font-medium text-sage-500">{name}</h3>
      <ul className="flex flex-wrap gap-1">{children}</ul>
    </div>
  )
}
