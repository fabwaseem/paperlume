"use client"

import { Download, Shirt } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { download, fileNameFor } from "@/lib/exporter"
import { useT } from "@/lib/i18n"
import { MOCKUPS, mockupOf, renderMockup, type MockupId } from "@/lib/mockups"
import { useCurrent } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, Chip, Section } from "../../ui"

/**
 * Product mockups (Stage 9): the design on a t-shirt, mug, sign or
 * phone, previewed live and exported as a PNG for shop listings.
 */
export function MockupsSection() {
  const t = useT()
  const design = useCurrent()
  const [mockupId, setMockupId] = useState<MockupId>("tshirt")
  const [colourId, setColourId] = useState(mockupOf("tshirt").colours[0].id)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const urlRef = useRef<string | null>(null)

  // The preview re-renders when the design, product or colour changes.
  useEffect(() => {
    let live = true
    const timer = setTimeout(() => {
      renderMockup(design, mockupId, colourId, 720)
        .then((blob) => {
          if (!live) return
          if (urlRef.current) URL.revokeObjectURL(urlRef.current)
          urlRef.current = URL.createObjectURL(blob)
          setPreview(urlRef.current)
        })
        .catch(() => {})
    }, 250)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [design, mockupId, colourId])

  const pick = (id: MockupId) => {
    setMockupId(id)
    setColourId(mockupOf(id).colours[0].id)
  }

  const exportPng = async () => {
    setBusy(true)
    try {
      const blob = await renderMockup(design, mockupId, colourId, 2000)
      download(blob, `${fileNameFor(design.name)}-${mockupId}-mockup.png`)
      toast("Mockup downloaded, ready for your shop listing", { tone: "success" })
    } catch {
      toast("The mockup could not be rendered", { tone: "error" })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title={t("publish.mockups")} icon={<Shirt size={15} />}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mockup product">
        {MOCKUPS.map((m) => (
          <Chip key={m.id} on={mockupId === m.id} onClick={() => pick(m.id)}>
            {m.name}
          </Chip>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mockup colour">
        {mockupOf(mockupId).colours.map((c) => (
          <Chip key={c.id} on={colourId === c.id} onClick={() => setColourId(c.id)}>
            <span className="size-3 rounded-full border border-hair-2" style={{ background: c.value }} aria-hidden />
            {c.label}
          </Chip>
        ))}
      </div>
      <div className="mx-auto w-[300px] overflow-hidden rounded-[18px] border border-hair">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- a locally rendered mockup
          <img src={preview} alt={`${mockupOf(mockupId).name} mockup of ${design.name}`} className="block w-full" />
        ) : (
          <div className="aspect-square w-full animate-pulse bg-card-2" aria-label="Rendering mockup" />
        )}
      </div>
      <Button variant="primary" onClick={() => void exportPng()} disabled={busy}>
        <Download size={15} /> Download mockup PNG
      </Button>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Drawn studio scenes, exported at 2000 × 2000 for shop listings. The design prints into the area a printer would
        use, so what you see is close to what arrives.
      </p>
    </Section>
  )
}
