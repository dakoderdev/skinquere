"use client"

import { useState } from "react"

import { LineIcon } from "@/components/log/line-icon"
import { ProductDialog } from "@/components/product-dialog"

/** A chip that opens the product dialog; onAdd gets the new product's id. */
export function AddProduct({ onAdd }: { onAdd: (id: string) => void }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex cursor-pointer items-center gap-2 rounded-panel-inner px-4 py-2.5 text-sm font-medium text-sage-500 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <LineIcon d="M12 5v14M5 12h14" />
        Add product
      </button>
      <ProductDialog open={open} onOpenChange={setOpen} onSaved={onAdd} />
    </>
  )
}
