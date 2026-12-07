"use client"

import { useState } from "react"
import { ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { buildPrompt, parseReply, type AiFill } from "@/lib/ai-fill"

/** Copies a prompt for any AI chat, then takes its reply back to fill the form. */
export function ProductAiFill({ known, onFill }: { known: () => AiFill; onFill: (fill: AiFill) => void }) {
  const [reply, setReply] = useState("")
  const [status, setStatus] = useState("")
  const [manual, setManual] = useState<string>()

  return (
    <details className="group shrink-0">
      <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-sage-900 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden />
        Fill with AI
      </summary>
      <div className="flex flex-col gap-3 pt-3">
        <p className="text-sm text-sage-700">
          Copy the prompt into an AI chat with web search on (a photo of the label helps), then paste its reply here.
        </p>
        <Button
          type="button"
          variant="outline"
          className="border-sage-400"
          onClick={async () => {
            const prompt = buildPrompt(known())
            try {
              await navigator.clipboard.writeText(prompt)
              setStatus("Prompt copied.")
            } catch {
              setManual(prompt)
              setStatus("Couldn't copy it. Select the text below instead.")
            }
          }}
        >
          Copy prompt
        </Button>
        {manual && <Textarea readOnly value={manual} aria-label="Prompt" className="max-h-32" />}
        <Textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          aria-label="AI reply"
          placeholder="Paste the reply"
          className="max-h-32"
        />
        <Button
          type="button"
          variant="outline"
          className="border-sage-400"
          disabled={!reply.trim()}
          onClick={() => {
            const fill = parseReply(reply)
            if (!fill) return setStatus("Couldn't find any product details in that reply.")
            onFill(fill)
            setReply("")
            setStatus("Filled in. AI can be wrong, so check it against the label before saving.")
          }}
        >
          Fill the form
        </Button>
        <p role="status" className="text-sm text-sage-900 empty:hidden">
          {status}
        </p>
      </div>
    </details>
  )
}
