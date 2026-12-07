import { EASE } from "@/components/log/styles"

export function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    // Rises in when it unlocks; transform and opacity only, so it stays cheap.
    <div
      className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none"
      style={{ animationTimingFunction: EASE }}
    >
      <h2 className="text-xl font-medium text-sage-700">{title}</h2>
      {children}
    </div>
  )
}
