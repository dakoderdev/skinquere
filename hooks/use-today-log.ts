"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"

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
  const products = useLiveQuery(
    async () =>
      (await db.products.filter((p) => !p.archived).toArray()).sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    [],
    []
  )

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

  /** Adds a product and ticks it for today. A name already on the list is ticked, not duplicated. */
  const addProduct = (name: string) =>
    db.transaction("rw", db.logs, db.products, async () => {
      const wanted = name.toLowerCase()
      const known = await db.products.filter((p) => p.name.toLowerCase() === wanted).first()
      const id = known?.id ?? crypto.randomUUID()
      if (known) await db.products.update(id, { archived: false })
      else
        await db.products.add({
          id,
          name,
          ingredients: [],
          verified: false,
          archived: false,
          createdAt: Date.now(),
        })
      const current = (await db.logs.get(date)) ?? (await blankLog(date))
      const others = current.productIds.filter((p) => p !== NO_PRODUCTS && p !== id)
      await update({ productIds: [...others, id] })
    })

  return { log, products, rednessDays, update, addProduct }
}
