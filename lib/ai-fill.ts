import { parseIngredients } from "@/lib/products"

const KEYS = ["name", "brand", "type", "size", "barcode", "ingredients", "ingredientsSource", "imageUrl"] as const

export type AiFill = Partial<Record<(typeof KEYS)[number], string>>

export function buildPrompt(known: AiFill) {
  const facts = Object.entries(known)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`)

  return `Find the details of a skincare product. Search the web for them yourself; don't ask me to look them up.

${facts.length ? `What I know:\n${facts.join("\n")}` :"I'll attach a photo or describe it. If I haven't yet, ask me which product it is."}

How to search. Don't stop at the first page that fails, try the next one:
1. Ingredients: the brand's own site, then INCIDecider, then large shops (Olive Young, YesStyle, Stylevana, Sephora, Boots, Amazon), then Open Beauty Facts.
2. Barcode (EAN or UPC): search the product name with "EAN", "UPC", "barcode" or "GTIN". Check shop spec tables, Open Beauty Facts and barcode lookup sites. If I gave a size, it must be that size's barcode.
3. Try other spellings too: without the brand, shorter names, and the name in the brand's home language.
If a page won't open, use what another page or the search results show.

When you're done, give a JSON object with these keys:
{"name": "", "brand": "", "type": "", "size": "", "barcode": "", "ingredients": [], "ingredientsSource": "", "imageUrl": ""}

Rules:
- Copy ingredients in order from a page you found or my photo. Never write them or a barcode from memory.
- ingredientsSource is the link you copied them from, or "the label".
- If you come across a direct link to a photo of this product (the image file itself, not the page), put it in imageUrl. Copy it exactly; never build one.
- Only after trying all of the above, leave what you didn't find as "" or [].`
}

/** Whether the last digit of an EAN or UPC matches the rest, which a made-up number rarely does. */
function validBarcode(code: string) {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false
  const sum = [...code].reverse().reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0)
  return sum % 10 === 0
}

/** Reads the JSON object out of a chat reply, ignoring any text around it. Null if there's nothing usable. */
export function parseReply(reply: string): AiFill | null {
  let data: Record<string, unknown>
  try {
    data = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1))
  } catch {
    return null
  }

  const fill: AiFill = {}
  for (const key of KEYS) {
    const value = data[key]
    const text = Array.isArray(value)
      ? value.filter((v) => typeof v === "string").join(", ")
      : typeof value === "string" || typeof value === "number"
        ? String(value)
        : ""
    if (text.trim()) fill[key] = text.trim()
  }
  if (fill.ingredients) fill.ingredients = parseIngredients(fill.ingredients).join(", ")
  if (fill.barcode) {
    const digits = fill.barcode.replace(/[\s-]/g, "")
    if (validBarcode(digits)) fill.barcode = digits
    else delete fill.barcode
  }
  return Object.keys(fill).length ? fill : null
}
