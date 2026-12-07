"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { ProductCard } from "@/components/product-card"
import { ProductDialog } from "@/components/product-dialog"
import { Button } from "@/components/ui/button"
import { useProducts } from "@/hooks/use-products"

export default function ProductsPage() {
  const products = useProducts()
  const [adding, setAdding] = useState(false)

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-2 sm:pb-4">
        <h1 className="font-display text-sage-800 text-4xl sm:text-5xl tracking-tighter">Products</h1>
        <Button size="lg" onClick={() => setAdding(true)}>
          <Plus data-icon="inline-start" />
          Add product
        </Button>
      </div>
      {products?.length === 0 && (
        <p className="text-sage-600">Nothing here yet. Add the products you use or are thinking of buying.</p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
        {products?.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      <ProductDialog open={adding} onOpenChange={setAdding} />
    </main>
  )
}
