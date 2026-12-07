import { ProductCard } from "@/components/product-card"
import type { Product } from "@/lib/db"

// A sandbox for tweaking the card. Placeholder product, not the real label.
const SAMPLE: Product = {
  id: "sample",
  barcode: "8806109105385",
  name: "Madeca Cream Time Reverse ZERO",
  brand: "Centellian24",
  type: "Moisturizer",
  size: "80 ml",
  image:
    "https://kbeautyforyou.hu/cdn/shop/files/Centellian24-Madeca-Cream-Time-Reverse-Zero-15ml.jpg?v=1782145116",
  ingredients: [
    "Centella Asiatica Extract",
    "Glycerin",
    "Squalane",
    "Hyaluronic Acid",
    "Niacinamide",
    "Panthenol",
    "Madecassoside",
    "Ceramide NP",
    "Allantoin",
    "Vitamin E",
    "Beta-Glucan",
  ],
  verified: false,
  archived: false,
  createdAt: 0,
}

export default function ProductCardPage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-4 py-8 sm:gap-6 sm:p-6 sm:py-12">
      <ProductCard product={SAMPLE} />
      <ProductCard product={{ ...SAMPLE, id: "sample-bare", image: undefined, ingredients: [], brand: undefined }} />
    </main>
  )
}
