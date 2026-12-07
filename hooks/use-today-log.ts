"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"

import { useProducts } from "@/hooks/use-products"
import { dayKey, db, NO_PRODUCTS, type Log } from "@/lib/db"

/** What a day starts as: products carried over from the last entry, or every active one on the first. */
async function blankLog(date: string): Promise<Log> {
  const active = await db.products.filter((p) => !p.archived).primaryKeys()
  const last = await db.logs.where("date").below(date).last()
  return {
    date,
    rating: null,
    dryness: null,
    drynessAreas: [],
    redness: null,
    outside: null,
    sunscreen: null,
    productIds: last ? last.productIds.filter((id) => active.includes(id)) : active,
    reactions: null,
    events: null,
    reactionProductIds: null,
    updatedAt: 0,
  }
}

/** Today's entry, saved on every change. `log` is undefined only while the first read is in flight. */
export function useTodayLog() {
  const [date] = useState(dayKey)

  const log = useLiveQuery(async () => (await db.logs.get(date)) ?? blankLog(date), [date])
  const products = useProducts() ?? []

  // How many of the last 14 days, today included, were logged with any redness.
  const rednessDays = useLiveQuery(
    () => {
      const from = new Date()
      from.setDate(from.getDate() - 13)
      return db.logs
        .where("date")
        .between(dayKey(from), date, true, true)
        .filter((l) => l.redness === "some" || l.redness === "lots")
        .count()
    },
    [date],
    0
  )

  const update = (patch: Partial<Omit<Log, "date">>) =>
    db.transaction("rw", db.logs, db.products, async () => {
      const current = (await db.logs.get(date)) ?? (await blankLog(date))
      await db.logs.put({ ...current, ...patch, updatedAt: Date.now() })
    })

  /** Ticks a product for today, for one just added from the log. */
  const tickProduct = (id: string) =>
    db.transaction("rw", db.logs, db.products, async () => {
      const current = (await db.logs.get(date)) ?? (await blankLog(date))
      const others = current.productIds.filter((p) => p !== NO_PRODUCTS && p !== id)
      await update({ productIds: [...others, id] })
    })

  return { log, products, rednessDays, update, tickProduct }
}
