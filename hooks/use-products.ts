"use client"

import { useLiveQuery } from "dexie-react-hooks"

import { db } from "@/lib/db"

/** Active products by name. Undefined only while the first read is in flight. */
export function useProducts() {
  return useLiveQuery(async () =>
    (await db.products.filter((p) => !p.archived).toArray()).sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  )
}
