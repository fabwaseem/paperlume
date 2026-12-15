/**
 * The embeddable editor SDK (Stage 10, Platform): Paperlume inside
 * another app. The host page loads `paperlume-sdk.js`, calls
 * `Paperlume.embed(element, options)`, and gets an editor iframe plus
 * callbacks. Host and editor talk over postMessage with a small
 * protocol:
 *
 *   host → editor   open       { template?, fields?, design? }
 *                   export     { format?, width? }
 *                   get-design
 *   editor → host   ready
 *                   exported   { dataUrl, filename }
 *                   saved      { design }
 *                   design     { design }
 *
 * The editor only listens to its parent window, and only in embed
 * mode (`/embed` or `?embed=1`), so a normal visit is unaffected.
 * Hosts should check `event.origin` before trusting a message; the
 * SDK does. An embedded editor is the whole editor: nothing is
 * removed or gated for being embedded.
 */

import { setContentPath } from "./editor"
import type { Design } from "./design"

export type EmbedMessage =
  | { type: "open"; template?: string; fields?: Record<string, string>; design?: unknown }
  | { type: "export"; format?: string; width?: number }
  | { type: "get-design" }

/** Whether this visit is an embedded editor. */
export function isEmbedMode(search: string, pathname: string): boolean {
  return new URLSearchParams(search).get("embed") === "1" || pathname.replace(/\/$/, "").endsWith("/embed")
}

/** A host message, checked before the editor acts on it. */
export function readEmbedMessage(data: unknown): EmbedMessage | null {
  if (!data || typeof data !== "object") return null
  const m = data as Record<string, unknown>
  if (m.paperlume !== "embed" || typeof m.type !== "string") return null
  switch (m.type) {
    case "open": {
      const fields: Record<string, string> = {}
      if (m.fields && typeof m.fields === "object") {
        for (const [k, v] of Object.entries(m.fields as Record<string, unknown>)) {
          if (typeof v === "string") fields[k] = v.slice(0, 2000)
        }
      }
      return {
        type: "open",
        template: typeof m.template === "string" ? m.template : undefined,
        fields,
        design: m.design && typeof m.design === "object" ? m.design : undefined,
      }
    }
    case "export":
      return {
        type: "export",
        format: ["png", "jpg", "webp", "svg"].includes(String(m.format)) ? String(m.format) : "png",
        width: typeof m.width === "number" ? Math.min(4000, Math.max(200, Math.round(m.width))) : 1200,
      }
    case "get-design":
      return { type: "get-design" }
    default:
      return null
  }
}

/** The embed URL for a host page, with the starting template. */
export function embedUrl(origin: string, template?: string): string {
  const base = `${origin.replace(/\/$/, "")}/embed`
  return template ? `${base}?template=${encodeURIComponent(template)}` : base
}

/** The snippet the panel shows a host developer. */
export function embedSnippet(origin: string, template = "sale"): string {
  return [
    `<div id="paperlume-editor" style="height:720px"></div>`,
    `<script src="${origin.replace(/\/$/, "")}/paperlume-sdk.js"></script>`,
    `<script>`,
    `  const editor = Paperlume.embed("#paperlume-editor", {`,
    `    template: "${template}",`,
    `    fields: { "headline.lead": "Sale ends Friday" },`,
    `    onExport: ({ dataUrl, filename }) => console.log(filename, dataUrl),`,
    `    onSave: ({ design }) => console.log("saved", design.name),`,
    `  });`,
    `  // editor.exportImage("png", 1600); editor.getDesign();`,
    `</script>`,
  ].join("\n")
}

/**
 * Starts the editor side of the bridge. Loaded on demand by the
 * studio in embed mode only, so a normal visit carries none of it.
 */
export async function startEmbedBridge(): Promise<void> {
  const [{ useStudio }, { renderDesignFile }, { normalize }] = await Promise.all([
    import("./store"),
    import("./exporter"),
    import("./design"),
  ])
  const post = (message: Record<string, unknown>) =>
    window.parent.postMessage({ paperlume: "embed", ...message }, "*")

  addEventListener("message", async (e) => {
    if (e.source !== window.parent) return
    const message = readEmbedMessage(e.data)
    if (!message) return
    const studio = useStudio.getState()
    if (message.type === "open") {
      if (message.design) {
        studio.importDesign(normalize(message.design as Design))
      } else if (message.template) {
        studio.newDesign(message.template)
      }
      if (message.fields && Object.keys(message.fields).length) {
        useStudio.getState().update((d) => {
          for (const [path, value] of Object.entries(message.fields!)) setContentPath(d, path, value)
        })
      }
      post({ type: "opened", design: useStudio.getState().design })
    } else if (message.type === "export") {
      const design = useStudio.getState().design
      const type = (message.format ?? "png") as "png" | "jpg" | "webp" | "svg"
      const blob = await renderDesignFile(design, type, message.width ?? 1200)
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error("Could not read the export"))
        reader.readAsDataURL(blob)
      })
      post({
        type: "exported",
        dataUrl,
        filename: `${design.name.replace(/[^\w-]+/g, "-").toLowerCase() || "design"}.${type}`,
      })
    } else if (message.type === "get-design") {
      post({ type: "design", design: useStudio.getState().design })
    }
  })

  // Saving in the embedded editor tells the host, once per save.
  let lastSavedRev: number | null = null
  useStudio.subscribe((s) => {
    if (s.savedRev !== null && s.savedRev === s.rev && s.savedRev !== lastSavedRev) {
      lastSavedRev = s.savedRev
      post({ type: "saved", design: s.design })
    }
  })

  post({ type: "ready" })
}
