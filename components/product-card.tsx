"use client"

import { useState } from "react"
import { useLiveQuery } from "dexie-react-hooks"
import { TubeLotion } from "lucide-react"

import { GLOW, tone } from "@/components/log/styles"
import { ProductDialog } from "@/components/product-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { db, type Product } from "@/lib/db"
import { cn } from "@/lib/utils"

const PREVIEW = 3

const formatDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

export function ProductCard({ product }: { product: Product }) {
  const [editing, setEditing] = useState(false)
  const sightings = useLiveQuery(
    () => db.sightings.where("productId").equals(product.id).reverse().sortBy("seenAt"),
    [product.id],
    []
  )
  const details = [product.brand, product.type, product.size].filter(Boolean) as string[]
  const { ingredients } = product
  const source = product.ingredientsSource

  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`${product.name}, open details`}
            style={tone(5)}
            className={cn(
              "text-green-800 w-full min-w-0 bg-product grid grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-4 gap-y-3 p-4 sm:gap-x-5 sm:p-5 text-sm text-left rounded-[min(var(--radius-4xl),24px)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700",
              GLOW
            )}
          />
        }
      >
        {product.image ? (
          <img className="w-24 sm:w-42 h-auto self-start rounded-lg sm:row-span-2" src={product.image} referrerPolicy="no-referrer" alt="" />
        ) : (
          <span className="flex aspect-square w-24 sm:w-42 self-start sm:row-span-2 items-center justify-center rounded-lg bg-green-100/40 text-green-900/50">
            <TubeLotion className="size-8" strokeWidth={1.5} aria-hidden />
          </span>
        )}
        <span className="flex min-w-0 flex-col wrap-break-word">
          <span className="text-green-900 text-base sm:text-lg font-medium pb-1">{product.name}</span>
          {details.length > 0 && (
            <span className="flex flex-wrap gap-1">
              {details.map((d) => (
                <Badge key={d} className="w-fit bg-green-900/80 text-green-200 capitalize text-xs py-2 px-2.5 sm:text-sm sm:py-2.75 sm:px-3">
                  {d}
                </Badge>
              ))}
            </span>
          )}
        </span>
        <span className="col-span-2 sm:col-span-1 flex min-w-0 flex-col bg-green-200/60 text-green-700 p-4 rounded-lg">
          <span className="text-green-800 text-xs font-medium pb-1">Ingredients</span>
          {ingredients.length ? (
            <span className="flex flex-wrap gap-1">
              {ingredients.slice(0, PREVIEW).map((name) => (
                <Badge key={name} className="bg-green-100 text-green-700 capitalize">{name}</Badge>
              ))}
              {ingredients.length > PREVIEW && (
                <Badge className="bg-transparent text-green-700 px-1">
                  +{ingredients.length - PREVIEW} more
                </Badge>
              )}
            </span>
          ) : (
            <span>None added yet</span>
          )}
        </span>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="pr-8">
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>
            {details.join(" · ") || "No details yet"}
            {product.barcode && <span className="block font-mono text-xs pt-0.5">{product.barcode}</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="no-scrollbar -mx-6 max-h-[60dvh] overflow-y-auto px-6 flex flex-col gap-4 text-sm">
          {product.notes && <p className="whitespace-pre-line">{product.notes}</p>}

          <div>
            <p className="text-xs font-medium pb-2">
              All ingredients
              {ingredients.length > 0 && !product.verified && (
                <span className="text-muted-foreground font-normal"> · unverified</span>
              )}
            </p>
            {ingredients.length ? (
              <div className="flex flex-wrap gap-1">
                {ingredients.map((name) => (
                  <Badge key={name} variant="secondary">{name}</Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">None added yet. Paste them from the label with Edit.</p>
            )}
            {source && (
              <p className="pt-2 text-xs text-muted-foreground">
                Source:{" "}
                {/^https?:\/\//.test(source) ? (
                  <a href={source} target="_blank" rel="noreferrer" className="underline">
                    {new URL(source).hostname}
                  </a>
                ) : (
                  source
                )}
              </p>
            )}
          </div>

          <Separator />

          <div>
            <p className="text-xs font-medium pb-2">Seen at shops</p>
            {sightings.length ? (
              <ul className="flex flex-col gap-1.5 tabular-nums">
                {sightings.map((s) => (
                  <li key={s.id} className="flex items-baseline gap-2">
                    <span className="grow">
                      {s.shop}
                      <span className="text-muted-foreground"> · {formatDate(s.seenAt)}</span>
                    </span>
                    <span className="font-medium">
                      {s.price} {s.currency}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">Not seen at a shop yet.</p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button size="lg" variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
        </DialogFooter>
        <ProductDialog open={editing} onOpenChange={setEditing} product={product} />
      </DialogContent>
    </Dialog>
  )
}
