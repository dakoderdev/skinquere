import { sourceName } from "@/lib/profile"

export function SuggestionText({ ingredient, reason, source }: { ingredient: string; reason?: string; source?: string }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="font-medium text-sage-900">{ingredient}</span>
      {reason && <span className="text-sm text-sage-700">{reason}</span>}
      {source && (
        <a href={source} target="_blank" rel="noreferrer" className="w-fit text-sm text-sage-700 underline underline-offset-3">
          Source: {sourceName(source)}
        </a>
      )}
    </span>
  )
}
