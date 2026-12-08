"use client"

import { useLiveQuery } from "dexie-react-hooks"

import { db } from "@/lib/db"

/** The profile, null if setup never ran, undefined while the first read is in flight. */
export function useProfile() {
  return useLiveQuery(async () => (await db.profile.get("me")) ?? null)
}
