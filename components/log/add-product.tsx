"use client"

import { useState } from "react"

import { LineIcon } from "@/components/log/line-icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

// "None" and "No" are already answers in the product lists.
const RESERVED = ["none", "no"]

/** A chip that turns into a name field, for a product that isn't on the list yet. */
export function AddProduct({ onAdd }: { onAdd: (name: string) => void }) {
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex cursor-pointer items-center gap-2 rounded-panel-inner px-4 py-2.5 text-sm font-medium text-sage-500 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <LineIcon d="M12 5v14M5 12h14" />
        Add product
      </button>
    )
  }

  return (
    <form
      className="flex basis-full items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const name = String(new FormData(e.currentTarget).get("name")).trim()
        if (name && !RESERVED.includes(name.toLowerCase())) onAdd(name)
        setOpen(false)
      }}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <Input name="name" aria-label="Product name" placeholder="Product name" autoFocus className="h-9" />
      <Button type="submit">Add</Button>
    </form>
  )
}
