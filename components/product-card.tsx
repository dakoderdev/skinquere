"use client"

import { CircleAlert, CircleCheck, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"

const PRODUCT_IMG =
  "https://kbeautyforyou.hu/cdn/shop/files/Centellian24-Madeca-Cream-Time-Reverse-Zero-15ml.jpg?v=1782145116"

const MORE_INGREDIENTS = [
  "Hyaluronic Acid",
  "Vitamin E",
  "Centella Asiatica Extract",
  "Madecassoside",
  "Glycerin",
  "Panthenol",
  "Squalane",
  "Ceramide NP",
  "Allantoin",
  "Beta-Glucan",
]

// Label order, highest concentration first. Placeholder list, not the real label.
const LABEL_ORDER = [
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
]
const FLAGGED = "Niacinamide"

const SIGHTINGS = [
  { shop: "K-Beauty For You", price: "8 490 Ft", date: "3 Dec 2026" },
  { shop: "Rossmann", price: "7 290 Ft", date: "21 Nov 2026" },
]

export function ProductCard() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Madeca Cream Time Reverse ZERO, open details"
            className="text-green-800 w-full max-w-xl bg-product flex gap-5 p-5 text-sm text-left rounded-[min(var(--radius-4xl),24px)] inset-ring-2 inset-ring-green-100/30 transition-transform duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          />
        }
      >
        <img className="max-w-42 h-auto self-start rounded-lg" src={PRODUCT_IMG} alt="" />
        <span className="flex flex-col w-full">
          <span className="text-green-900 text-lg font-medium pb-1">Madeca Cream Time Reverse ZERO</span>
          <span className="flex flex-wrap gap-1 pb-4">
            <Badge className="w-fit bg-green-900/80 text-green-200 text-sm py-2.75 px-3">Centellian24</Badge>
            <Badge className="w-fit bg-green-900/80 text-green-200 text-sm py-2.75 px-3">Moisturizer</Badge>
            <Badge className="w-fit bg-green-900/80 text-green-200 text-sm py-2.75 px-3">80 ml</Badge>
          </span>
          <span className="flex flex-col bg-green-200/60 w-full grow text-green-700 p-4 rounded-lg">
            <span className="text-green-800 text-xs font-medium pb-1">Ingredients</span>
            <span className="flex flex-wrap gap-1">
              <Badge className="bg-amber-100 text-amber-900">
                Niacinamide
              </Badge>
              {MORE_INGREDIENTS.slice(0, 3).map((name) => (
                <Badge key={name} className="bg-green-100 text-green-700">{name}</Badge>
              ))}
              <Badge className="bg-transparent text-green-700 px-1">
                +{MORE_INGREDIENTS.length - 3} more
              </Badge>
            </span>
          </span>
        </span>
      </DialogTrigger>

      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Madeca Cream Time Reverse ZERO</DialogTitle>
          <DialogDescription>
            Centellian24 · Moisturizer · 80 ml
            <span className="block font-mono text-xs pt-0.5">8806109105385</span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 text-sm">
          <ul className="flex flex-col gap-2.5">
            <li className="flex gap-2">
              <CircleCheck className="size-4 shrink-0 mt-0.5 text-green-600" aria-hidden />
              No salicylic acid or BHA, which you avoid.
            </li>
            <li className="flex gap-2">
              <CircleAlert className="size-4 shrink-0 mt-0.5 text-amber-700" aria-hidden />
              <span>
                <span className="font-medium">Niacinamide: possible.</span>{" "}
                Can sting dry, sensitive skin in higher strengths.
                <span className="block text-xs text-muted-foreground pt-0.5">
                  Source: not found
                </span>
              </span>
            </li>
          </ul>

          <Separator />

          <div>
            <p className="text-xs font-medium pb-2">
              All ingredients
              <span className="text-muted-foreground font-normal"> · unverified</span>
            </p>
            <div className="flex flex-wrap gap-1">
              {LABEL_ORDER.map((name) =>
                name === FLAGGED ? (
                  <Badge key={name} className="bg-amber-100 text-amber-900">
                    <CircleAlert data-icon="inline-start" aria-hidden />
                    {name}
                    <span className="sr-only"> (possible flag)</span>
                  </Badge>
                ) : (
                  <Badge key={name} variant="secondary">{name}</Badge>
                )
              )}
            </div>
          </div>

          <Separator />

          <div>
            <div className="flex items-center justify-between pb-2">
              <p className="text-xs font-medium">Seen at shops</p>
              <Button size="xs" variant="ghost" className="text-muted-foreground">
                <Plus data-icon="inline-start" />
                Add price
              </Button>
            </div>
            <ul className="flex flex-col gap-1.5 tabular-nums">
              {SIGHTINGS.map((s) => (
                <li key={s.shop} className="flex items-baseline gap-2">
                  <span className="grow">
                    {s.shop}
                    <span className="text-muted-foreground"> · {s.date}</span>
                  </span>
                  <span className="font-medium">{s.price}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
