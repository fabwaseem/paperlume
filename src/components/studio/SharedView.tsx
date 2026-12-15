"use client"

import { Copy, ExternalLink } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { DesignCanvas } from "@/components/DesignCanvas"
import type { Design } from "@/lib/design"
import { BASE_WIDTH, baseHeight, formatOf } from "@/lib/formats"
import { allPages, pageDesign } from "@/lib/pages"
import { bioLinks } from "@/lib/publish"
import { isUnpublished, REPORT_REASONS, useModeration, type ReportReason } from "@/lib/moderation"
import { parseShareHash, type SharePayload } from "@/lib/share"
import { useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Wordmark } from "./Brand"
import { Button } from "./ui"

/**
 * What a share link opens (Stage 8, Feature 2). The design rides in the
 * address hash, so this renders with no server and no account: view is
 * read-only, embed is the design alone for an iframe, copy and
 * template hand the visitor their own editable design in the studio.
 * Loaded on demand; the editor never pays for it.
 */

/** One design page, scaled to the width it is given. Read-only: nothing here is editable. */
export function ScaledDesign({ design, maxWidth = 960 }: { design: Design; maxWidth?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const h = baseHeight(formatOf(design))
  const scale = width ? Math.min(1, width / BASE_WIDTH) : 0
  return (
    <div ref={ref} className="mx-auto w-full" style={{ maxWidth }}>
      <div
        className="pointer-events-none relative mx-auto overflow-hidden rounded-[4px] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_30px_70px_-30px_rgb(0_0_0/0.45)]"
        style={{ width: BASE_WIDTH * scale || "100%", height: h * scale || undefined, aspectRatio: scale ? undefined : `${BASE_WIDTH} / ${h}` }}
        inert
        aria-label={design.name}
        role="img"
      >
        {scale > 0 && (
          <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: BASE_WIDTH, height: h }}>
            <DesignCanvas design={design} />
          </div>
        )}
      </div>
    </div>
  )
}

/** The opt-in credit line: shown only when the sharer turned it on, linking back with their referral code. */
function CreditLine({ credit, extra }: { credit?: string; extra?: string }) {
  if (!credit) return extra ? <p className="pb-4 text-center text-[12.5px] text-fg-3">{extra}</p> : null
  return (
    <p className="pb-4 text-center text-[12.5px] text-fg-3">
      <a href={`/?ref=${encodeURIComponent(credit)}`} className="underline underline-offset-2">
        Made with Paperlume
      </a>
      .{extra ? ` ${extra}` : ""}
    </p>
  )
}

function Pages({ design, maxWidth }: { design: Design; maxWidth?: number }) {
  const pages = allPages(design)
  return (
    <div className="grid w-full justify-items-center gap-6">
      {pages.map((_, i) => (
        <ScaledDesign key={i} design={pageDesign(design, i)} maxWidth={maxWidth} />
      ))}
    </div>
  )
}

/**
 * Reporting and takedown requests on a public page (Stage 10, Trust
 * and safety). No account needed; a report changes nothing until a
 * person reviews it in the moderation queue.
 */
function ReportFooter({ design }: { design: Design }) {
  const [open, setOpen] = useState<"none" | "report" | "takedown" | "done">("none")
  const [reason, setReason] = useState<ReportReason>("spam")
  const [detail, setDetail] = useState("")
  const [claimant, setClaimant] = useState("")
  const [contact, setContact] = useState("")
  const [work, setWork] = useState("")
  const [statement, setStatement] = useState("")

  const field =
    "w-full rounded-[12px] border border-hair bg-card px-3 py-2 text-[13.5px] text-fg outline-none focus:border-fg/35"

  if (open === "done") {
    return (
      <p className="pb-6 text-center text-[12.5px] text-fg-3">
        Thank you. A person will review this; nothing changes until they do.
      </p>
    )
  }
  return (
    <div className="grid w-full max-w-[480px] justify-items-center gap-3 pb-6">
      <div className="flex gap-4 text-[12.5px] text-fg-3">
        <button type="button" className="underline underline-offset-2" onClick={() => setOpen(open === "report" ? "none" : "report")}>
          Report this page
        </button>
        <button type="button" className="underline underline-offset-2" onClick={() => setOpen(open === "takedown" ? "none" : "takedown")}>
          Request a takedown
        </button>
      </div>
      {open === "report" && (
        <form
          className="grid w-full gap-2.5 text-left"
          onSubmit={(e) => {
            e.preventDefault()
            useModeration.getState().fileReport({ designId: design.id, designName: design.name, reason, detail })
            setOpen("done")
          }}
        >
          <label className="grid gap-1 text-[12.5px] font-[650] text-fg-2">
            Why are you reporting it?
            <select className={field} value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
              {REPORT_REASONS.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-[12.5px] font-[650] text-fg-2">
            Anything else we should know?
            <textarea className={field} rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} />
          </label>
          <Button type="submit" variant="primary">Send report</Button>
        </form>
      )}
      {open === "takedown" && (
        <form
          className="grid w-full gap-2.5 text-left"
          onSubmit={(e) => {
            e.preventDefault()
            const problem = useModeration.getState().fileTakedown({
              claimant,
              contact,
              work,
              url: location.href,
              designId: design.id,
              statement,
            })
            if (problem) return toast(problem, { tone: "error" })
            setOpen("done")
          }}
        >
          <label className="grid gap-1 text-[12.5px] font-[650] text-fg-2">
            Your name or organisation
            <input className={field} value={claimant} onChange={(e) => setClaimant(e.target.value)} />
          </label>
          <label className="grid gap-1 text-[12.5px] font-[650] text-fg-2">
            Contact email
            <input className={field} type="email" value={contact} onChange={(e) => setContact(e.target.value)} />
          </label>
          <label className="grid gap-1 text-[12.5px] font-[650] text-fg-2">
            The work that is yours
            <input className={field} value={work} onChange={(e) => setWork(e.target.value)} placeholder="My photograph of…" />
          </label>
          <label className="grid gap-1 text-[12.5px] font-[650] text-fg-2">
            Your statement
            <textarea
              className={field}
              rows={3}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="I believe this use is not authorised by me or by law."
            />
          </label>
          <Button type="submit" variant="primary">Send takedown request</Button>
        </form>
      )}
    </div>
  )
}

export function SharedView({ onDone }: { onDone: () => void }) {
  const [payload] = useState<SharePayload | null>(() =>
    typeof location === "undefined" ? null : parseShareHash(location.hash),
  )

  // Copy and template links hand over an editable design, then get out
  // of the way: the hash is cleared so a reload does not re-import.
  useEffect(() => {
    if (!payload) return
    if (payload.mode === "copy" && payload.design) {
      useStudio.getState().importDesign(payload.design)
      history.replaceState(null, "", location.pathname + location.search)
      toast("Your copy is open. Press Save to keep it in this browser.", { tone: "success" })
      onDone()
    } else if (payload.mode === "template" && payload.templateId) {
      useStudio.getState().newDesign(payload.templateId)
      history.replaceState(null, "", location.pathname + location.search)
      toast("Fresh design from the template. Make it yours.", { tone: "success" })
      onDone()
    }
    // Once: the payload is read from the address on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!payload || !payload.design) {
    return (
      <main className="grid h-dvh place-items-center bg-bg px-6 text-center">
        <div className="grid justify-items-center gap-3">
          <Wordmark />
          <p className="max-w-[420px] text-[14px] leading-[1.55] text-fg-2">
            This share link looks damaged, or it was cut short on its way here. Ask for the full link, or start a
            design of your own.
          </p>
          <Button variant="primary" onClick={onDone}>
            Open Paperlume
          </Button>
        </div>
      </main>
    )
  }

  const { design, mode, by } = payload

  // A page unpublished after a report or takedown (Stage 10) says so
  // instead of showing the design.
  if ((mode === "page" || mode === "bio") && isUnpublished(design.id)) {
    return (
      <main className="grid h-dvh place-items-center bg-bg px-6 text-center">
        <div className="grid justify-items-center gap-3">
          <Wordmark />
          <p className="max-w-[420px] text-[14px] leading-[1.55] text-fg-2">
            This page has been unpublished. If you published it and believe that is a mistake, the workspace owner can
            restore it from the moderation queue.
          </p>
          <Button variant="primary" onClick={onDone}>
            Open Paperlume
          </Button>
        </div>
      </main>
    )
  }

  if (mode === "embed") {
    return (
      <main className="grid min-h-dvh place-items-center bg-transparent p-2">
        <Pages design={design} maxWidth={1200} />
      </main>
    )
  }

  // A published page: the design as a public page of its own.
  if (mode === "page") {
    const links = bioLinks(design)
    return (
      <main className="min-h-dvh bg-bg">
        <div className="mx-auto grid max-w-[1080px] justify-items-center gap-5 px-4 py-10">
          <Wordmark />
          <h1 className="text-center text-[30px] font-[750] tracking-[-0.02em]">{design.name}</h1>
          {design.content.lede && (
            <p className="max-w-[640px] text-center text-[15px] leading-[1.6] text-fg-2">{design.content.lede}</p>
          )}
          <Pages design={design} />
          {links.length > 0 && (
            <nav className="flex flex-wrap justify-center gap-2" aria-label="Links">
              {links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="press rounded-full border border-hair bg-card px-4 py-2 text-[13.5px] font-[650]"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          )}
          {by && <p className="text-center text-[12.5px] text-fg-3">Published by {by}</p>}
          <CreditLine credit={payload.credit} />
          <ReportFooter design={design} />
        </div>
      </main>
    )
  }

  // A link-in-bio page: the brand, the photo, and the design's own
  // links as buttons.
  if (mode === "bio") {
    const links = bioLinks(design)
    const brand = design.content.brand
    const photo = design.content.photo.adjustedSrc || design.content.photo.src
    return (
      <main className="min-h-dvh bg-bg">
        <div className="mx-auto grid max-w-[480px] justify-items-center gap-4 px-4 py-12">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="size-24 rounded-full object-cover shadow-[0_18px_36px_-16px_rgb(0_0_0/0.45)]" />
          ) : (
            <span className="grid size-24 place-items-center rounded-full bg-card text-[30px] font-[750]">
              {(brand.name || design.name).slice(0, 1)}
            </span>
          )}
          <h1 className="text-center text-[26px] font-[750] tracking-[-0.02em]">{brand.name || design.name}</h1>
          {brand.role && <p className="-mt-2 text-center text-[14px] text-fg-2">{brand.role}</p>}
          {design.content.lede && (
            <p className="text-center text-[13.5px] leading-[1.6] text-fg-3">{design.content.lede}</p>
          )}
          <nav className="grid w-full gap-2.5 pt-2" aria-label="Links">
            {links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="press rounded-[16px] border border-hair bg-card px-5 py-3.5 text-center text-[15px] font-[650] shadow-[0_10px_24px_-18px_rgb(0_0_0/0.5)]"
              >
                {l.label}
              </a>
            ))}
            {links.length === 0 && (
              <p className="text-center text-[13px] text-fg-3">No links on this design yet.</p>
            )}
          </nav>
          <div className="pt-4">
            <CreditLine credit={payload.credit} />
          </div>
          <ReportFooter design={design} />
        </div>
      </main>
    )
  }

  // A printer's download page: print-ready files, no account needed.
  if (mode === "print") {
    const grab = async (kind: "pdf" | "png") => {
      try {
        const { download, fileNameFor, renderDesignFile } = await import("@/lib/exporter")
        const blob =
          kind === "pdf"
            ? await renderDesignFile(design, "pdf", 2400, 0.95, { bleed: true, marks: true })
            : await renderDesignFile(design, "png", 2400)
        download(blob, `${fileNameFor(design.name)}-print.${kind}`)
      } catch {
        toast("Couldn't make that file. Try again in a moment.", { tone: "error" })
      }
    }
    return (
      <main className="min-h-dvh bg-bg">
        <div className="mx-auto grid max-w-[1080px] justify-items-center gap-5 px-4 py-10">
          <Wordmark />
          <h1 className="text-center text-[26px] font-[750] tracking-[-0.02em]">{design.name}</h1>
          <p className="max-w-[560px] text-center text-[14.5px] leading-[1.6] text-fg-2">
            {by ? `${by} sent this design for printing. ` : ""}The PDF is print-ready: 3&nbsp;mm bleed and crop
            marks included, at the design&apos;s exact print size.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="volt" onClick={() => void grab("pdf")}>
              Download print PDF
            </Button>
            <Button onClick={() => void grab("png")}>Download PNG</Button>
          </div>
          <Pages design={design} />
          <CreditLine credit={payload.credit} />
        </div>
      </main>
    )
  }

  const makeCopy = () => {
    useStudio.getState().importDesign(design)
    history.replaceState(null, "", location.pathname + location.search)
    toast("Your copy is open. Press Save to keep it in this browser.", { tone: "success" })
    onDone()
  }

  return (
    <main className="min-h-dvh bg-bg">
      <header className="safe-t sticky top-0 z-10 border-b border-hair bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[60px] max-w-[1080px] items-center gap-3 px-4">
          <Wordmark />
          <span className="min-w-0 flex-1 truncate text-[13px] text-fg-3">
            {by ? `Shared by ${by}` : "Shared design"} · view only
          </span>
          <Button onClick={onDone}>
            <ExternalLink size={15} /> <span className="max-md:hidden">Open Paperlume</span>
          </Button>
          <Button variant="volt" onClick={makeCopy}>
            <Copy size={15} /> Make a copy
          </Button>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1080px] justify-items-center gap-5 px-4 py-8">
        <h1 className="text-center text-[24px] font-[750] tracking-[-0.02em]">{design.name}</h1>
        <Pages design={design} />
        <CreditLine
          credit={payload.credit}
          extra="This link carries the design itself, so it shows exactly what was shared."
        />
      </div>
    </main>
  )
}
