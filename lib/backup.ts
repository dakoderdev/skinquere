import { db, upgradeLog, type Log, type Product, type Profile, type Sighting } from "@/lib/db"

/** Bump when the backup shape changes, and teach importBackup to upgrade the older one. */
export const BACKUP_VERSION = 2

export interface Backup {
  app: "skinquere"
  version: number
  exportedAt: number
  profile: Profile[]
  logs: Log[]
  products: Product[]
  sightings: Sighting[]
}

export async function exportBackup(): Promise<Backup> {
  return db.transaction("r", [db.profile, db.logs, db.products, db.sightings], async () => ({
    app: "skinquere",
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    profile: await db.profile.toArray(),
    logs: await db.logs.toArray(),
    products: await db.products.toArray(),
    sightings: await db.sightings.toArray(),
  }))
}

/** Replaces everything on the device with the backup. */
export async function importBackup(data: unknown) {
  const backup = data as Partial<Backup>
  if (backup?.app !== "skinquere" || typeof backup.version !== "number") {
    throw new Error("This file isn't a skinquere backup.")
  }
  if (backup.version > BACKUP_VERSION) {
    throw new Error("This backup comes from a newer version of the app. Update the app first.")
  }

  if (backup.version < 2) backup.logs?.forEach(upgradeLog)

  await db.transaction("rw", [db.profile, db.logs, db.products, db.sightings], async () => {
    await Promise.all([db.profile.clear(), db.logs.clear(), db.products.clear(), db.sightings.clear()])
    await db.profile.bulkAdd(backup.profile ?? [])
    await db.logs.bulkAdd(backup.logs ?? [])
    await db.products.bulkAdd(backup.products ?? [])
    await db.sightings.bulkAdd(backup.sightings ?? [])
  })
}
