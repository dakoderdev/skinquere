"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"

import { dayKey, db, type Log } from "@/lib/db"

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
    outside: false,
    sunscreen: null,
    productIds: last ? last.productIds.filter((id) => active.includes(id)) : active,
    reactions: [],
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

  const update = (patch: Partial<Omit<Log, "date">>) =>
    db.transaction("rw", db.logs, db.products, async () => {
      const current = (await db.logs.get(date)) ?? (await blankLog(date))
      await db.logs.put({ ...current, ...patch, updatedAt: Date.now() })
    })

  return { log, products, update }
}
