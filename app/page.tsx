"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { CheckIn } from "@/components/check-in"
import { EASE } from "@/components/log/styles"
import { cn } from "@/lib/utils"
import { SkinRating, moodColor } from "@/components/skin-rating"
import { useProfile } from "@/hooks/use-profile"
import { useTodayLog } from "@/hooks/use-today-log"
import type { Log } from "@/lib/db"

const today = new Date().toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

export default function Page() {
  const { log, products, rednessDays, update, tickProduct } = useTodayLog()
  const mood = log?.rating ?? null
  const profile = useProfile()
  const router = useRouter()
  const name = profile?.name

  useEffect(() => {
    if (profile === null) router.replace("/setup")
  }, [profile, router])
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <main className="relative mx-auto flex flex-col isolate overflow-x-clip">
      {/* One painted glow per mood, crossfaded by opacity, so a new rating never repaints the blur. */}
      {([null, 1, 2, 3, 4, 5] as const).map((m) => (
        <div
          key={m ?? "none"}
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[28rem] rounded-full blur-3xl will-change-[opacity]"
          style={{
            backgroundColor: m ? moodColor(m, 0.88, 0.55) : "oklch(0.9 0.06 150 / 0.35)",
            opacity: m === mood ? 1 : 0,
            transition: "opacity 600ms ease-out",
          }}
        />
      ))}
      {/* Pill padding is subtracted from the wrapper so the logo loads exactly where it used to sit. */}
      <div className="pointer-events-none sticky top-0 z-10 px-1 pt-2 pb-2 md:hidden">
        <div
          // The glass sits on ::before and only fades, so scrolling never re-runs the blur or shadow.
          className={cn(
            "pointer-events-auto relative isolate w-fit origin-top-left px-3 py-2 will-change-transform",
            "before:absolute before:inset-0 before:-z-10 before:rounded-full before:border before:border-white/80 before:bg-white/65 before:shadow-soft before:backdrop-blur-md before:transition-opacity before:duration-300",
            scrolled ? "before:opacity-100" : "before:opacity-0"
          )}
          style={{
            transform: scrolled ? "translate(0.5rem, 0.25rem) scale(0.82)" : "none",
            transition: `transform 400ms ${EASE}`,
          }}
        >
          <div className="font-display text-sage-800 text-3xl sm:text-4xl leading-none tracking-tighter">
            skinquere
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4 pt-0 md:pt-4">
        <div className="flex flex-col gap-3 pb-8">
          <h1 className="font-display text-sage-800 tracking-tighter text-7xl leading-16">
            {name ? (
              <>
                Welcome, <br className="md:hidden" />
                {name}!
              </>
            ) : (
              "Welcome!"
            )}
          </h1>
          <p className="text-sage-600 text-base">{today}</p>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-xl text-sage-700 font-medium">How is your skin feeling today?</h2>
          <SkinRating
            value={mood}
            onValueChange={(rating) => update({ rating: rating as Log["rating"] })}
          />
        </div>
        <CheckIn
          log={log}
          products={products}
          rednessDays={rednessDays}
          onChange={update}
          onAddProduct={tickProduct}
        />
      </div>
    </main>
  )
}
