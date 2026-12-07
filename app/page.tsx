"use client"

import { useState } from "react"

import { SkinRating, moodColor } from "@/components/skin-rating"

const today = new Date().toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

export default function Page() {
  const [mood, setMood] = useState<number | null>(null)

  return (
    <main className="relative mx-auto flex flex-col isolate overflow-x-clip">
      {/* Ambient glow that takes on the colour of today's rating. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[28rem] rounded-full blur-3xl"
        style={{
          backgroundColor: mood ? moodColor(mood, 0.88, 0.55) : "oklch(0.9 0.06 150 / 0.35)",
          transition: "background-color 600ms ease-out",
        }}
      />
      <div className="sticky top-0 z-10 p-4 backdrop-blur-xl md:hidden">
        <div className="font-display text-sage-800 text-3xl sm:text-4xl leading-none tracking-tighter">
          skinquere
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
      </div>
    </main>
  )
}
