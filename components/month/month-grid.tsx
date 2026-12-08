"use client"

import { useMemo, useState } from "react"
import { Popover } from "@base-ui/react/popover"

import { isComplete } from "@/components/check-in"
import { LineIcon } from "@/components/log/line-icon"
import { GAP, PANEL, tone } from "@/components/log/styles"
import { DaySummary } from "@/components/month/day-summary"
import { firstUses, marksOf } from "@/components/month/marks"
import { Face, MOODS, moodColor } from "@/components/skin-rating"
import { dayKey, parseDay, type Log, type Product } from "@/lib/db"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]
const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

const CELL = "relative aspect-square rounded-xl"

/** One month of logs, a day per cell; tapping a logged or missed day opens its summary above it. */
export function MonthGrid({
  month,
  logs,
  products,
}: {
  /** "YYYY-MM" */
  month: string
  /** Every log, sorted by date. */
  logs: Log[]
  products: Product[]
}) {
  // One popover serves every day; the tapped cell passes its date along.
  const [handle] = useState(() => Popover.createHandle<string>())
  const [today] = useState(dayKey)

  const byDate = useMemo(() => new Map(logs.map((l) => [l.date, l])), [logs])
  const firstUse = useMemo(() => firstUses(logs), [logs])
  const productsById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])
  const started = logs[0]?.date

  const [year, m] = month.split("-").map(Number)
  const first = new Date(year, m - 1, 1)
  const mondayOffset = (first.getDay() + 6) % 7
  const length = new Date(year, m, 0).getDate()
  const days = Array.from({ length }, (_, i) => dayKey(new Date(year, m - 1, i + 1)))

  return (
    <>
      <div className={cn("flex flex-col", PANEL)} style={{ gap: GAP }}>
        <div aria-hidden className="grid grid-cols-7 pt-1.5 pb-1" style={{ gap: GAP }}>
          {WEEKDAYS.map((d, i) => (
            <span key={i} className="text-center text-xs font-medium text-sage-500">
              {d}
            </span>
          ))}
        </div>
        <ol className="grid grid-cols-7" style={{ gap: GAP }}>
          {days.map((date, i) => (
            <li key={date} style={i === 0 ? { gridColumnStart: mondayOffset + 1 } : undefined}>
              <Day
                date={date}
                log={byDate.get(date)}
                firstUse={firstUse.get(date)?.map((id) => productsById.get(id)?.name ?? "a product")}
                today={date === today}
                // Days before the first entry or after today hold nothing to open.
                open={!!started && date >= started && date <= today}
                handle={handle}
              />
            </li>
          ))}
        </ol>
      </div>

      <Popover.Root handle={handle}>
        {({ payload }) =>
          payload && (
            <Popover.Portal>
              <Popover.Positioner side="top" sideOffset={12} collisionPadding={12} className="z-50">
                <Popover.Popup
                  className={cn(
                    "w-80 max-w-[calc(100vw-1.5rem)] origin-(--transform-origin) rounded-panel border border-white/80 bg-white/95 p-1.5 shadow-soft backdrop-blur-xl outline-none",
                    "transition-[opacity,scale] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-96 data-ending-style:opacity-0 data-starting-style:scale-96 data-starting-style:opacity-0 motion-reduce:transition-none"
                  )}
                >
                  <DaySummary
                    date={payload}
                    log={byDate.get(payload)}
                    products={productsById}
                    firstUse={firstUse.get(payload) ?? []}
                  />
                  <Popover.Arrow
                    className={cn(
                      "size-3.5 rotate-45 rounded-xs border-white/80 bg-white/95",
                      "data-[side=top]:-bottom-1.75 data-[side=top]:border-r data-[side=top]:border-b",
                      "data-[side=bottom]:-top-1.75 data-[side=bottom]:border-t data-[side=bottom]:border-l"
                    )}
                  />
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          )
        }
      </Popover.Root>
    </>
  )
}

function Day({
  date,
  log,
  firstUse,
  today,
  open,
  handle,
}: {
  date: string
  log: Log | undefined
  firstUse: string[] | undefined
  today: boolean
  open: boolean
  handle: Popover.Handle<string>
}) {
  const day = Number(date.slice(8))
  const numeral = (
    <span
      className={cn(
        "absolute top-1 left-1 z-10 min-w-5 rounded-full px-1 text-center text-[0.6875rem] leading-5 font-medium tabular-nums sm:text-xs",
        today && "bg-sage-800 text-white"
      )}
    >
      {day}
    </span>
  )

  if (!open) {
    return (
      <div className={cn(CELL, "text-sage-400")}>
        {today && <span className="sr-only">Today, </span>}
        {numeral}
      </div>
    )
  }

  const rating = log?.rating ?? null
  const complete = isComplete(log)
  const marks = log ? marksOf(log) : []
  const [top] = marks

  const weekday = WEEKDAY_NAMES[(parseDay(date).getDay() + 6) % 7]
  const label = [
    `${weekday} ${day}${today ? ", today" : ""}`,
    !log ? "nothing logged" : rating ? MOODS[rating - 1].label : "no rating",
    log && !complete && "not finished",
    marks.length && marks.map((m) => m.label.toLowerCase()).join(", "),
    firstUse && `first time using ${firstUse.join(", ")}`,
  ]
    .filter(Boolean)
    .join("; ")

  return (
    <Popover.Trigger
      handle={handle}
      payload={date}
      aria-label={label}
      className={cn(
        CELL,
        "block w-full outline-none transition-[scale,box-shadow] duration-200 ease-out active:scale-95 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:ring-2 data-popup-open:ring-sage-700 motion-reduce:transition-none",
        !log && "border border-dashed border-sage-300 text-sage-500 hover:bg-white/70",
        log && !rating && "bg-sage-100 text-sage-600",
        // A finished day is washed and lit like a chosen answer; one left halfway fades, face included.
        rating && complete && "shadow-[inset_0_0_8px_2px_oklch(1_0_0/0.7)]"
      )}
      style={
        rating
          ? {
              ...tone(rating),
              backgroundColor: moodColor(rating, 0.95, complete ? 1 : 0.45),
              color: moodColor(rating, 0.38),
            }
          : undefined
      }
    >
      {numeral}
      {rating && (
        <Face
          mood={rating}
          className={cn(
            "absolute top-[58%] left-[56%] size-[66%] -translate-1/2",
            !complete && "opacity-50"
          )}
        />
      )}
      {firstUse && (
        <span
          aria-hidden
          className="absolute top-1.5 right-1.5 z-10 size-2 rounded-full bg-(--neutral-ink) ring-2 ring-white/70"
        />
      )}
      {top && (
        <span
          aria-hidden
          className="absolute right-0.5 bottom-0.5 z-10 flex h-4.5 items-center gap-px rounded-full bg-white/85 px-0.5 shadow-[0_1px_2px_oklch(0.3_0.03_150/0.12)] sm:right-1 sm:bottom-1 sm:h-5 sm:px-1"
        >
          <LineIcon d={top.icon} className="size-3.5 sm:size-4" />
          {marks.length > 1 && (
            <span className="pr-0.5 text-[0.5625rem] leading-none font-semibold tabular-nums sm:text-[0.625rem]">
              +{marks.length - 1}
            </span>
          )}
        </span>
      )}
    </Popover.Trigger>
  )
}
