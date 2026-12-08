"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { Download, Upload, X } from "lucide-react"

import { PANEL } from "@/components/log/styles"
import { CautionPicker, CautionText, cautionKey } from "@/components/profile/caution-form"
import { SuggestionText } from "@/components/profile/suggestion-text"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useProfile } from "@/hooks/use-profile"
import { exportBackup, importBackup, type Backup } from "@/lib/backup"
import { dayKey, type Caution } from "@/lib/db"
import { ACTIVES, CONCERNS, known, SENSITIVITY, SKIN_TYPES, updateProfile } from "@/lib/profile"
import { cn } from "@/lib/utils"

const LIST = cn(PANEL, "flex flex-col divide-y divide-sage-200 p-0 sm:max-w-none")

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-medium text-sage-700">{title}</h2>
      {children}
    </section>
  )
}

export default function ProfilePage() {
  const profile = useProfile()
  const [adding, setAdding] = useState(false)
  if (profile === undefined) return null

  const avoid = profile?.avoid ?? []
  const suggested = avoid.filter((c) => c.origin === "suggested")
  const mine = avoid.filter((c) => c.origin === "mine")
  const remove = (caution: Caution) =>
    updateProfile((p) => ({ ...p, avoid: p.avoid.filter((c) => c !== p.avoid[avoid.indexOf(caution)]) }))
  const removeButton = (c: Caution) => (
    <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${c.ingredient}`} onClick={() => remove(c)}>
      <X />
    </Button>
  )

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-10 p-4 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-sage-800 text-4xl tracking-tighter sm:text-5xl">
          {profile?.name || "Me"}
        </h1>
        <Link href="/setup" className={buttonVariants({ size: "lg", variant: profile ? "outline" : "default" })}>
          {profile ? "Redo setup" : "Set up"}
        </Link>
      </div>

      {profile ? (
        <dl className={cn(PANEL, "grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 p-4 text-sm sm:max-w-none")}>
          <dt className="text-sage-700">Skin type</dt>
          <dd className="font-medium text-sage-900">{profile.skinType ? SKIN_TYPES[profile.skinType] : "Not set"}</dd>
          <dt className="text-sage-700">Dealing with</dt>
          <dd className="font-medium text-sage-900">
            {known(CONCERNS, profile.concerns).map((c) => CONCERNS[c]).join(", ") || "Nothing picked"}
          </dd>
          <dt className="text-sage-700">Reacts</dt>
          <dd className="font-medium text-sage-900">{profile.sensitivity ? SENSITIVITY[profile.sensitivity] : "Not set"}</dd>
          <dt className="text-sage-700">Used before</dt>
          <dd className="font-medium text-sage-900">
            {known(ACTIVES, profile.tried).map((a) => ACTIVES[a]).join(", ") || "Nothing picked"}
          </dd>
        </dl>
      ) : (
        <p className="text-sage-700">
          Setup asks about your skin and what has reacted on it, so products can be checked against it later.
        </p>
      )}

      {profile && (
        <Section title="Go carefully with">
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-medium text-sage-900">Found myself</h3>
            {mine.length ? (
              <ul className={LIST}>
                {mine.map((c, i) => (
                  <li key={i} className="flex items-start justify-between gap-4 p-4">
                    <CautionText caution={c} />
                    {removeButton(c)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-sage-700">Nothing yet. Add anything that has reacted on you.</p>
            )}
            {adding ? (
              <CautionPicker
                exclude={mine.flatMap((c) => cautionKey(c) ?? [])}
                onAdd={(c) => {
                  updateProfile((p) => ({ ...p, avoid: [...p.avoid, c] }))
                  setAdding(false)
                }}
              />
            ) : (
              <Button type="button" variant="outline" className="self-start" onClick={() => setAdding(true)}>
                Add something that reacted
              </Button>
            )}
          </div>
          <div className="flex flex-col gap-2 pt-3">
            <h3 className="text-sm font-medium text-sage-900">Suggested</h3>
            {suggested.length ? (
              <ul className={LIST}>
                {suggested.map((c, i) => (
                  <li key={i} className="flex items-start justify-between gap-4 p-4">
                    <SuggestionText {...c} />
                    {removeButton(c)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-sage-700">None kept. Redo setup to see suggestions for your answers.</p>
            )}
          </div>
        </Section>
      )}

      <Section title="Backup">
        <BackupControls />
      </Section>
    </main>
  )
}

function BackupControls() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Backup>()
  const [status, setStatus] = useState("")

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-sage-700 text-pretty">
        Everything lives only in this browser. Export a copy now and then, and import it on a new phone or after
        clearing site data.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            const blob = new Blob([JSON.stringify(await exportBackup())], { type: "application/json" })
            const link = document.createElement("a")
            link.href = URL.createObjectURL(blob)
            link.download = `skinquere-backup-${dayKey()}.json`
            link.click()
            URL.revokeObjectURL(link.href)
            setStatus("Backup downloaded.")
          }}
        >
          <Download data-icon="inline-start" />
          Export
        </Button>
        <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
          <Upload data-icon="inline-start" />
          Import
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            if (!file) return
            try {
              setPending(JSON.parse(await file.text()))
            } catch {
              setStatus("That file couldn't be read as a backup.")
            }
          }}
        />
      </div>
      <p role="status" className="text-sm text-sage-900 empty:hidden">
        {status}
      </p>

      <Dialog open={!!pending} onOpenChange={(open) => !open && setPending(undefined)}>
        <DialogContent>
          <DialogHeader className="pr-8">
            <DialogTitle className="text-lg text-sage-900">Replace everything on this device?</DialogTitle>
            <DialogDescription className="text-sage-700">
              Your current log, products and profile will be replaced by this backup
              {pending?.exportedAt ? ` from ${new Date(pending.exportedAt).toLocaleDateString("en-GB")}` : ""}. This
              can&apos;t be undone, so export first if you&apos;re unsure.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="ghost" size="lg" onClick={() => setPending(undefined)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="lg"
              onClick={async () => {
                try {
                  await importBackup(pending)
                  setStatus("Backup imported.")
                } catch (err) {
                  setStatus(err instanceof Error ? err.message : "Couldn't import that backup.")
                }
                setPending(undefined)
              }}
            >
              Replace
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
