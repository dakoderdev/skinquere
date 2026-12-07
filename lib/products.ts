import { db, type Product } from "@/lib/db"

export type ProductDraft = Pick<
  Product,
  "name" | "brand" | "type" | "size" | "barcode" | "ingredients" | "ingredientsSource" | "notes" | "image"
> &
  Partial<Pick<Product, "verified">>

/** A problem the person can fix, worded to be shown as is. */
export class ProductError extends Error {}

// "None" and "No" are already answers in the log's product lists.
const RESERVED = ["none", "no"]

/** Splits a pasted label on commas and new lines; a comma before a digit stays, as in 1,2-Hexanediol. */
export const parseIngredients = (text: string) =>
  text
    .split(/,(?!\d)|\n/)
    .map((s) => s.trim())
    .filter(Boolean)

/** Adds a product, or updates the one with this id, and returns its id. */
export function saveProduct(draft: ProductDraft, id?: string) {
  return db.transaction("rw", db.products, async () => {
    const name = draft.name.toLowerCase()
    if (RESERVED.includes(name)) {
      throw new ProductError("“None” and “No” are answers in the log, so pick another name.")
    }
    const clash = await db.products
      .filter((p) => !p.archived && p.id !== id && p.name.toLowerCase() === name)
      .first()
    if (clash) throw new ProductError("A product with this name is already on your list.")
    if (draft.barcode) {
      const owner = await db.products.where("barcode").equals(draft.barcode).first()
      if (owner && owner.id !== id) throw new ProductError(`This barcode belongs to ${owner.name}.`)
    }

    if (id) {
      await db.products.update(id, draft)
      return id
    }
    const newId = crypto.randomUUID()
    await db.products.add({ verified: true, ...draft, id: newId, archived: false, createdAt: Date.now() })
    return newId
  })
}

export const archiveProduct = (id: string) => db.products.update(id, { archived: true })

/** Shrinks a photo to a JPEG data URL, small enough to live in IndexedDB and plain-JSON backups. */
export async function readImage(file: Blob, longest = 800) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL("image/jpeg", 0.8)
}

/** Keeps a copy of a linked image for offline use, or just the link if the site won't allow copying. */
export async function imageFromUrl(url: string) {
  if (!/^https?:\/\//i.test(url)) throw new Error("Not a web link")
  const img = new Image()
  img.referrerPolicy = "no-referrer"
  img.src = url
  await img.decode()
  try {
    const response = await fetch(url, { referrerPolicy: "no-referrer" })
    if (!response.ok) return url
    return await readImage(await response.blob())
  } catch {
    return url
  }
}
