import Dexie, { type EntityTable } from "dexie"

// Stored values are stable keys; the UI maps them to its own wording.
export type Level = "none" | "some" | "lots"
export type Area = "forehead" | "nose" | "outerEyes" | "cheeks" | "chin" | "other"
export type Sunscreen = "yes" | "no"
export type Outside = "stayedIn" | "some" | "lots"
export type Reaction = "stinging" | "itching" | "newPimple" | "flaking" | "puffiness" | "other"
export type DayEvent = "picked" | "sleptBadly" | "newMedication"

export type SkinType = "dry" | "oily" | "combination" | "normal" | "notSure"
export type Sensitivity = "very" | "sometimes" | "rarely"
export type Concern =
  | "breakouts" | "pores" | "redness" | "rosacea" | "flaking" | "dullness"
  | "texture" | "unevenTone" | "darkSpots" | "fineLines" | "eczema"
export type Active =
  | "retinoids" | "vitaminC" | "glycolic" | "lactic" | "salicylic" | "benzoyl" | "azelaic" | "niacinamide"
export type Symptom = "stinging" | "redness" | "breakouts" | "peeling" | "itching"

export interface Caution {
  ingredient: string
  origin: "suggested" | "mine"
  suggestionId?: string
  reason?: string
  source?: string
  activeId?: Active
  productId?: string
  symptoms?: Symptom[]
  happened?: string
  when?: string
}

export interface Profile {
  id: "me"
  name?: string
  skinType?: SkinType
  sensitivity?: Sensitivity
  concerns: Concern[]
  tried?: Active[]
  avoid: Caution[]
  habits: string[]
  setupAt?: number
}

/**
 * One entry per day; answers stay null until given, so a half-filled day is still saved.
 * For reactions, events and reactionProductIds (what was applied before stinging or itching),
 * [] is an explicit "Nothing" or "No". Version 1 saved [] for skipped days too, hence upgradeLog.
 * productIds may also hold NO_PRODUCTS (or "other" in old entries).
 */
export interface Log {
  date: string
  rating: 1 | 2 | 3 | 4 | 5 | null
  dryness: Level | null
  drynessAreas: Area[]
  redness: Level | null
  outside: Outside | null
  sunscreen: Sunscreen | null
  productIds: string[]
  reactions: Reaction[] | null
  events: DayEvent[] | null
  reactionProductIds: string[] | null
  note?: string
  updatedAt: number
}

export interface Product {
  id: string
  barcode?: string
  name: string
  brand?: string
  type?: string
  size?: string
  image?: string
  ingredients: string[]
  ingredientsSource?: string
  /** False for Claude-bridge imports, so their flags read as "possible". */
  verified: boolean
  /** Never deleted, so old logs keep pointing at something. */
  archived: boolean
  notes?: string
  createdAt: number
}

export interface Sighting {
  id: string
  productId: string
  shop: string
  price: number
  currency: string
  seenAt: number
}

export const db = new Dexie("skinquere") as Dexie & {
  profile: EntityTable<Profile, "id">
  logs: EntityTable<Log, "date">
  products: EntityTable<Product, "id">
  sightings: EntityTable<Sighting, "id">
}

db.version(1).stores({
  profile: "id",
  logs: "date",
  // &barcode is unique but optional; archived is filtered in memory, as IndexedDB can't index booleans.
  products: "id, &barcode, brand, *ingredients",
  sightings: "id, productId, seenAt",
})

export function upgradeLog(log: Log) {
  if (!log.reactions?.length) log.reactions = null
  log.events ??= null
  log.reactionProductIds ??= null
}

db.version(2).upgrade((tx) => tx.table<Log>("logs").toCollection().modify(upgradeLog))

/** Today's key in local time, not UTC, so a late-night entry lands on the right day. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export const parseDay = (key: string) => {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export const NO_PRODUCTS = "none"
