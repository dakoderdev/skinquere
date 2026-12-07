import Dexie, { type EntityTable } from "dexie"

// Stored values are stable keys; the UI maps them to its own wording.
export type Level = "none" | "some" | "lots"
export type Area = "nose" | "outerEyes" | "cheeks" | "other"
export type Sunscreen = "yes" | "no"
export type Outside = "stayedIn" | "some" | "lots"
export type Reaction = "stinging" | "itching" | "newPimple" | "flaking" | "puffiness" | "other"

export interface Profile {
  id: "me"
  skinType?: string
  concerns: string[]
  avoid: { ingredient: string; reason: string; source?: string }[]
  habits: string[]
}

/** One entry per day; answers stay null until given, so a half-filled day is still saved. productIds may also hold NO_PRODUCTS or OTHER_PRODUCT. */
export interface Log {
  date: string
  rating: 1 | 2 | 3 | 4 | 5 | null
  dryness: Level | null
  drynessAreas: Area[]
  redness: Level | null
  outside: Outside | null
  sunscreen: Sunscreen | null
  productIds: string[]
  reactions: Reaction[]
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

db.on("populate", (tx) => {
  const now = Date.now()
  for (const name of ["Madeca cream", "Sunscreen", "Thermal spray"]) {
    tx.table("products").add({
      id: crypto.randomUUID(),
      name,
      ingredients: [],
      verified: false,
      archived: false,
      createdAt: now,
    } satisfies Product)
  }
})

/** Today's key in local time, not UTC, so a late-night entry lands on the right day. */
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export const NO_PRODUCTS = "none"
export const OTHER_PRODUCT = "other"
