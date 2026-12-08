import { db, type Active, type Caution, type Concern, type Profile, type Sensitivity, type SkinType, type Symptom } from "@/lib/db"

export const SKIN_TYPES: Record<SkinType, string> = {
  dry: "Dry",
  oily: "Oily",
  combination: "Combination",
  normal: "Normal",
  notSure: "Not sure",
}

export const SENSITIVITY: Record<Sensitivity, string> = {
  very: "Often: stings or turns red easily",
  sometimes: "Sometimes: only certain products bother it",
  rarely: "Rarely: almost anything is fine",
}

export const CONCERNS: Record<Concern, string> = {
  breakouts: "Acne or pimples",
  pores: "Enlarged pores",
  redness: "Redness",
  rosacea: "Rosacea",
  flaking: "Dryness or flaking",
  dullness: "Dullness",
  texture: "Rough texture",
  unevenTone: "Uneven tone",
  darkSpots: "Dark spots",
  fineLines: "Fine lines",
  eczema: "Eczema",
}

export const ACTIVES: Record<Active, string> = {
  retinoids: "Retinol or retinoids",
  vitaminC: "Vitamin C",
  glycolic: "Glycolic acid",
  lactic: "Lactic acid",
  salicylic: "Salicylic acid",
  benzoyl: "Benzoyl peroxide",
  azelaic: "Azelaic acid",
  niacinamide: "Niacinamide",
}

export const SYMPTOMS: Record<Symptom, string> = {
  stinging: "Stinging",
  redness: "Redness",
  breakouts: "Breakouts",
  peeling: "Dryness or peeling",
  itching: "Itching",
}

export interface Suggestion {
  id: string
  ingredient: string
  skinTypes: SkinType[]
  concerns: Concern[]
  sensitive?: boolean
  reason: string
  sourceName: string
  source: string
}

const AAD_DRY = "https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin"
const NHS_ECZEMA = "https://www.nhs.uk/conditions/atopic-eczema/treatment/"
const AAD_TIPS = "https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-tips-dermatologists-use"

// Only advice read on the linked page. Add an entry only after opening and checking its source.
export const SUGGESTIONS: Suggestion[] = [
  {
    id: "dry-alcohol",
    ingredient: "Alcohol",
    skinTypes: ["dry"],
    concerns: ["flaking"],
    sensitive: true,
    reason: "Dermatologists list it among ingredients to stop using if your skin is dry.",
    sourceName: "AAD",
    source: AAD_DRY,
  },
  {
    id: "dry-fragrance",
    ingredient: "Fragrance",
    skinTypes: ["dry"],
    concerns: ["flaking"],
    sensitive: true,
    reason: "Listed among ingredients to stop using on dry skin. Products sold as “unscented” can still hold chemicals that irritate.",
    sourceName: "AAD",
    source: AAD_DRY,
  },
  {
    id: "dry-retinoids",
    ingredient: "Retinoids",
    skinTypes: ["dry"],
    concerns: ["flaking"],
    reason: "Listed among ingredients to stop using if your skin is dry.",
    sourceName: "AAD",
    source: AAD_DRY,
  },
  {
    id: "dry-deodorant-soap",
    ingredient: "Deodorant soap",
    skinTypes: ["dry"],
    concerns: ["flaking"],
    sensitive: true,
    reason: "Too harsh for dry, sensitive skin.",
    sourceName: "AAD",
    source: AAD_DRY,
  },
  {
    id: "eczema-aqueous-cream",
    ingredient: "Aqueous cream",
    skinTypes: [],
    concerns: ["eczema"],
    reason: "The NHS advises against it for eczema, as it can irritate the skin.",
    sourceName: "NHS",
    source: NHS_ECZEMA,
  },
  {
    id: "eczema-soap",
    ingredient: "Soap",
    skinTypes: [],
    concerns: ["eczema"],
    reason: "Can make eczema worse. The NHS suggests washing with an emollient instead.",
    sourceName: "NHS",
    source: NHS_ECZEMA,
  },
  {
    id: "breakouts-scrubs",
    ingredient: "Face scrubs",
    skinTypes: [],
    concerns: ["breakouts"],
    reason: "Scrubbing irritates skin, which can make acne and other skin conditions worse.",
    sourceName: "AAD",
    source: AAD_TIPS,
  },
]

export const suggestionsFor = (skinType: SkinType | undefined, sensitivity: Sensitivity | undefined, concerns: Concern[]) =>
  SUGGESTIONS.filter(
    (s) =>
      (skinType && s.skinTypes.includes(skinType)) ||
      (sensitivity === "very" && s.sensitive) ||
      s.concerns.some((c) => concerns.includes(c))
  )

export const fromSuggestion = (s: Suggestion): Caution => ({
  ingredient: s.ingredient,
  origin: "suggested",
  suggestionId: s.id,
  reason: s.reason,
  source: s.source,
})

export const EMPTY_PROFILE: Profile = { id: "me", concerns: [], tried: [], avoid: [], habits: [] }

/** Drops keys an older version stored, so they can't reach a label map as undefined. */
export const known = <K extends string>(map: Record<K, string>, keys: readonly string[] = []) =>
  keys.filter((k): k is K => k in map)

export const finishSetup = (profile: Profile) => db.profile.put({ ...profile, setupAt: Date.now() })

export async function updateProfile(change: (profile: Profile) => Profile) {
  await db.transaction("rw", db.profile, async () => {
    await db.profile.put(change((await db.profile.get("me")) ?? EMPTY_PROFILE))
  })
}

export const sourceName = (url?: string) =>
  url ? SUGGESTIONS.find((s) => s.source === url)?.sourceName ?? new URL(url).hostname : undefined
