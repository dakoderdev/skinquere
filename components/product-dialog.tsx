"use client"

import { useRef, useState } from "react"
import { ChevronRight, ImagePlus } from "lucide-react"

import { ProductAiFill } from "@/components/product-ai-fill"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { Product } from "@/lib/db"
import { archiveProduct, imageFromUrl, parseIngredients, ProductError, readImage, saveProduct } from "@/lib/products"
import { cn } from "@/lib/utils"

const TYPES = ["Cleanser", "Toner", "Serum", "Moisturizer", "Sunscreen", "Mask", "Exfoliant", "Treatment"]

// The shared fields are a pale tint, too faint against a white dialog.
const LEGIBLE = [
  "**:data-[slot=input]:border-sage-400 **:data-[slot=input]:bg-white",
  "**:data-[slot=textarea]:border-sage-400 **:data-[slot=textarea]:bg-white",
  "**:data-[slot=input]:placeholder:text-sage-500 **:data-[slot=textarea]:placeholder:text-sage-500",
].join(" ")

/** Adds a product, or edits one when given. onSaved gets the product's id. */
export function ProductDialog({
  open,
  onOpenChange,
  product,
  onSaved,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product
  onSaved?: (id: string) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("flex max-h-[calc(100dvh-1.5rem)] flex-col gap-4 sm:max-w-lg", LEGIBLE)}>
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg text-sage-900">{product ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription className="text-sage-700">Only the name is needed. The rest can wait.</DialogDescription>
        </DialogHeader>
        <ProductForm
          product={product}
          onDone={(id) => {
            onOpenChange(false)
            if (id) onSaved?.(id)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-sage-900">
      {label}
      {children}
    </label>
  )
}

function ProductForm({ product, onDone }: { product?: Product; onDone: (id?: string) => void }) {
  const [image, setImage] = useState(product?.image)
  const [error, setError] = useState<string>()
  const formRef = useRef<HTMLFormElement>(null)
  const moreRef = useRef<HTMLDetailsElement>(null)
  const [aiIngredients, setAiIngredients] = useState<string>()
  const loadLink = async (url: string) => {
    try {
      setImage(await imageFromUrl(url.trim()))
      setError(undefined)
    } catch {
      setError("That image link didn't load. Open the image on its own and copy that address.")
    }
  }
  const field = (key: string) => formRef.current?.elements.namedItem(key) as HTMLInputElement | null
  const hasMore = !!(
    product?.size ||
    product?.ingredients.length ||
    product?.ingredientsSource ||
    product?.barcode ||
    product?.notes
  )

  return (
    <form
      ref={formRef}
      className="flex min-h-0 flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const text = (key: string) => String(data.get(key) ?? "").trim() || undefined
        const name = text("name")
        if (!name) return setError("Give it a name.")
        const ingredients = parseIngredients(String(data.get("ingredients") ?? ""))
        const same = (list?: string) => list === ingredients.join(", ")
        // Ingredients stay unverified while they're exactly what the AI said.
        const verified = same(aiIngredients) ? false : same(product?.ingredients.join(", ")) ? product!.verified : true
        try {
          const id = await saveProduct(
            {
              name,
              brand: text("brand"),
              type: text("type"),
              size: text("size"),
              barcode: text("barcode"),
              ingredients,
              verified,
              ingredientsSource: text("ingredientsSource"),
              notes: text("notes"),
              image,
            },
            product?.id
          )
          onDone(id)
        } catch (err) {
          setError(err instanceof ProductError ? err.message : "Couldn't save it. Try again.")
        }
      }}
    >
      <div className="-mx-6 flex min-h-0 flex-col gap-4 overflow-y-auto border-y border-sage-300 px-6 py-4 scrollbar-thin">
      <ProductAiFill
        known={() =>
          Object.fromEntries(["name", "brand", "size", "barcode"].map((key) => [key, field(key)?.value.trim()]))
        }
        onFill={(fill) => {
          for (const [key, value] of Object.entries(fill)) {
            const input = field(key)
            if (input) input.value = value
          }
          if (fill.imageUrl && !image) loadLink(fill.imageUrl)
          if (fill.ingredients) setAiIngredients(fill.ingredients)
          if (moreRef.current) moreRef.current.open = true
        }}
      />
      <div className="flex shrink-0 items-center gap-4">
        <label className="flex size-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-sage-400 bg-sage-100 text-sage-700 has-focus-visible:ring-2 has-focus-visible:ring-ring">
          {image ? (
            <img src={image} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-6" aria-hidden />
          )}
          <input
            type="file"
            accept="image/*"
            aria-label="Photo"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                setImage(await readImage(file))
              } catch {
                setError("That photo couldn't be read.")
              }
            }}
          />
        </label>
        {image ? (
          <button type="button" onClick={() => setImage(undefined)} className="text-sm text-sage-800 underline">
            Remove photo
          </button>
        ) : (
          <div className="flex min-w-0 grow flex-col gap-1.5">
            <p className="text-sm text-sage-700">Add a photo, or paste an image link.</p>
            <Input
              aria-label="Image link"
              inputMode="url"
              placeholder="https://"
              className="h-9"
              onPaste={(e) => {
                e.preventDefault()
                loadLink(e.clipboardData.getData("text"))
              }}
              onBlur={(e) => e.target.value.trim() && loadLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return
                e.preventDefault()
                loadLink(e.currentTarget.value)
              }}
            />
          </div>
        )}
      </div>

      <Field label="Name">
        <Input name="name" defaultValue={product?.name} required autoFocus className="h-10" />
      </Field>
      <Field label="Brand">
        <Input name="brand" defaultValue={product?.brand} className="h-10" />
      </Field>
      <Field label="Type">
        <Input name="type" defaultValue={product?.type} list="product-types" className="h-10" />
        <datalist id="product-types">
          {TYPES.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </Field>

      <details ref={moreRef} open={hasMore} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-sage-900 [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
          More details
        </summary>
        <div className="flex flex-col gap-4 pt-4">
          <Field label="Size">
            <Input name="size" defaultValue={product?.size} placeholder="50 ml" className="h-10" />
          </Field>
          <Field label="Ingredients">
            <Textarea
              name="ingredients"
              defaultValue={product?.ingredients.join(", ")}
              placeholder="Paste them from the label, in label order"
              className="min-h-24"
            />
          </Field>
          <Field label="Where the ingredients came from">
            <Input
              name="ingredientsSource"
              defaultValue={product?.ingredientsSource}
              placeholder="A link, or “the label”"
              className="h-10"
            />
          </Field>
          <Field label="Barcode">
            <Input name="barcode" defaultValue={product?.barcode} inputMode="numeric" className="h-10" />
          </Field>
          <Field label="Notes">
            <Textarea name="notes" defaultValue={product?.notes} />
          </Field>
        </div>
      </details>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <DialogFooter>
        {product && (
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="sm:mr-auto"
            onClick={async () => {
              await archiveProduct(product.id)
              onDone()
            }}
          >
            Remove from list
          </Button>
        )}
        <Button type="submit" size="lg">
          {product ? "Save" : "Add"}
        </Button>
      </DialogFooter>
    </form>
  )
}
