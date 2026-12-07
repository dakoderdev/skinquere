"use client"

import { useEffect, useState } from "react"

import { CheckIn } from "@/components/check-in"
import { EASE } from "@/components/log/styles"
import { cn } from "@/lib/utils"
import { SkinRating, moodColor } from "@/components/skin-rating"

const today = new Date().toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

export default function Page() {
  const [mood, setMood] = useState<number | null>(null)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <main className="relative mx-auto flex flex-col isolate overflow-x-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[28rem] rounded-full blur-3xl"
        style={{
          backgroundColor: mood ? moodColor(mood, 0.88, 0.55) : "oklch(0.9 0.06 150 / 0.35)",
          transition: "background-color 600ms ease-out",
        }}
      />
      {/* Pill padding is subtracted from the wrapper so the logo loads exactly where it used to sit. */}
      <div className="pointer-events-none sticky top-0 z-10 px-1 pt-2 pb-2 md:hidden">
        <div
          className={cn(
            "pointer-events-auto w-fit origin-top-left rounded-full border px-3 py-2",
            scrolled
              ? "border-white/80 bg-white/65 shadow-soft backdrop-blur-md"
              : "border-transparent bg-transparent shadow-none backdrop-blur-none"
          )}
          style={{
            transform: scrolled ? "translate(0.5rem, 0.25rem) scale(0.82)" : "none",
            transition: `transform 400ms ${EASE}, background-color 300ms ease-out, border-color 300ms ease-out, box-shadow 300ms ease-out, backdrop-filter 300ms ease-out`,
          }}
        >
          <div className="font-display text-sage-800 text-3xl sm:text-4xl leading-none tracking-tighter">
            skinquere
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 p-4 pt-0 md:pt-4">
        <div className="flex flex-col gap-3 pb-8">
          <h1 className="font-display text-sage-800 tracking-tighter text-7xl leading-16">
            Welcome, <br className="md:hidden" />David!
          </h1>
          <p className="text-sage-600 text-base">{today}</p>
        </div>
        <div className="flex flex-col gap-4">
          <h2 className="text-xl text-sage-700 font-medium">How is your skin feeling today?</h2>
          <SkinRating value={mood} onValueChange={setMood} />
        </div>
        <CheckIn />
      </div>
    </main>
  )
}
