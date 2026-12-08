"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useLiveQuery } from "dexie-react-hooks"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { MonthGrid } from "@/components/month/month-grid"
import { Face } from "@/components/skin-rating"
import { buttonVariants } from "@/components/ui/button"
import { db, dayKey } from "@/lib/db"
import { cn } from "@/lib/utils"

const MONTH = /^\d{4}-\d{2}$/

const shift = (month: string, by: number) => dayKey(new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1 + by, 1)).slice(0, 7)

export default function MonthPage() {
  return (
    <Suspense>
      <Month />
    </Suspense>
  )
}

function Month() {
  const params = useSearchParams()
  const current = dayKey().slice(0, 7)
  const asked = params.get("m")
  const month = asked && MONTH.test(asked) && asked <= current ? asked : current

  const logs = useLiveQuery(() => db.logs.orderBy("date").toArray())
  // Archived products too, so old days still name what was used.
  const products = useLiveQuery(() => db.products.toArray())

  const first = logs?.[0]?.date.slice(0, 7)
  const canGoBack = !!first && month > first
  const canGoOn = month < current

  const [year, m] = month.split("-").map(Number)
  const name = new Date(year, m - 1, 1).toLocaleDateString("en-GB", { month: "long" })

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4 pt-8">
      <div className="flex items-end justify-between gap-3 pb-4 sm:max-w-md">
        <h1 className="font-display text-sage-800 text-5xl tracking-tighter">
          {name}
          {year !== new Date().getFullYear() && <span className="text-sage-400"> {year}</span>}
        </h1>
        <div className="flex gap-1 pb-1">
          <MonthLink href={`/month?m=${shift(month, -1)}`} enabled={canGoBack} label="Previous month">
            <ChevronLeft />
          </MonthLink>
          <MonthLink href={`/month?m=${shift(month, 1)}`} enabled={canGoOn} label="Next month">
            <ChevronRight />
          </MonthLink>
        </div>
      </div>

      {logs && products && (
        <>
          <MonthGrid month={month} logs={logs} products={products} />
          {logs.length === 0 ? (
            <p className="text-sm text-sage-600">Days show up here once you&apos;ve logged them.</p>
          ) : (
            <Legend />
          )}
        </>
      )}
    </main>
  )
}

function MonthLink({
  href,
  enabled,
  label,
  children,
}: {
  href: string
  enabled: boolean
  label: string
  children: React.ReactNode
}) {
  const className = cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "rounded-full text-sage-700")
  return enabled ? (
    <Link href={href} replace aria-label={label} className={className}>
      {children}
    </Link>
  ) : (
    <span aria-disabled aria-label={label} className={cn(className, "text-sage-300 hover:bg-transparent")}>
      {children}
    </span>
  )
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 px-1 text-xs text-sage-600">
      <li className="flex items-center gap-2">
        <span aria-hidden className="size-2 rounded-full bg-(--neutral-ink)" />
        First time using a product
      </li>
      <li className="flex items-center gap-2">
        <Face mood={4} className="size-4 opacity-50" />
        Not finished
      </li>
      <li className="flex items-center gap-2">
        <span aria-hidden className="size-3.5 rounded-[0.3rem] border border-dashed border-sage-400" />
        Nothing logged
      </li>
    </ul>
  )
}
