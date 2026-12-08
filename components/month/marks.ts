import { EVENTS, ICONS, REACTIONS } from "@/components/check-in"
import { NO_PRODUCTS, type Log, type Reaction } from "@/lib/db"

// "Other" has no drawn icon of its own in the log, so the calendar gives it a plain ring.
const RING = "M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7z"

export type Mark = { label: string; icon: string }

/** Everything a day's cell could show, most telling first: the cell draws the first and counts the rest. */
export function marksOf(log: Log): Mark[] {
  const reactions = log.reactions ?? []
  const events = log.events ?? []
  const linked: Reaction[] = log.reactionProductIds?.length
    ? reactions.filter((r) => r === "stinging" || r === "itching")
    : []
  const labels = [
    ...events.filter((e) => e === "newMedication").map((e) => EVENTS[e]),
    ...linked.map((r) => REACTIONS[r]),
    ...reactions.filter((r) => !linked.includes(r)).map((r) => REACTIONS[r]),
    ...events.filter((e) => e !== "newMedication").map((e) => EVENTS[e]),
  ]
  return labels.map((label) => ({ label, icon: ICONS[label] ?? RING }))
}

/**
 * Products by the day they were first logged, for logs sorted by date.
 * The first entry is left out: every product starts ticked there, so none of them is new.
 */
export function firstUses(logs: Log[]) {
  const seen = new Set<string>()
  const byDay = new Map<string, string[]>()
  logs.forEach((log, i) => {
    for (const id of log.productIds) {
      if (id === NO_PRODUCTS || id === "other" || seen.has(id)) continue
      seen.add(id)
      if (i > 0) byDay.set(log.date, [...(byDay.get(log.date) ?? []), id])
    }
  })
  return byDay
}
