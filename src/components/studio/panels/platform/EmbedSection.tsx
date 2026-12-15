"use client"

import { AppWindow } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { embedSnippet, embedUrl } from "@/lib/embed"
import { Button, Section } from "../../ui"

/**
 * The embeddable editor SDK (Stage 10, Platform): the whole editor
 * inside another app, with a live demo below running the real thing
 * in a frame. The host gets exports and saves through callbacks.
 */
export function EmbedSection() {
  const [origin] = useState(() => (typeof location === "undefined" ? "" : location.origin))
  const [demo, setDemo] = useState(false)
  const [lastExport, setLastExport] = useState<string | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (!demo) return
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return
      const m = e.data as { paperlume?: string; type?: string; filename?: string }
      if (m?.paperlume === "embed" && m.type === "exported") setLastExport(m.filename ?? "export")
    }
    addEventListener("message", onMessage)
    return () => removeEventListener("message", onMessage)
  }, [demo])

  return (
    <Section title="Embed SDK" icon={<AppWindow size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Put the editor inside your own app: one script, one call, and callbacks for exports and saves. The embedded
        editor is the whole editor, with nothing removed or gated for being embedded.
      </p>
      <pre className="overflow-x-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[11px] leading-[1.6] text-fg-2">
        {embedSnippet(origin || "https://your-paperlume.example")}
      </pre>
      <div className="grid gap-1.5 text-[12px] leading-[1.5] text-fg-3">
        <p>
          <span className="font-mono text-fg-2">editor.open({"{"} template, fields, design {"}"})</span> starts a
          design; <span className="font-mono text-fg-2">editor.exportImage(&quot;png&quot;, 1600)</span> answers through{" "}
          <span className="font-mono text-fg-2">onExport</span>; saving in the frame answers through{" "}
          <span className="font-mono text-fg-2">onSave</span> with the design itself.
        </p>
      </div>
      {!demo ? (
        <Button onClick={() => setDemo(true)}>Try the live embed</Button>
      ) : (
        <div className="grid gap-2">
          <iframe
            ref={frame}
            title="Paperlume editor demo"
            src={embedUrl(origin, "sale")}
            className="h-[420px] w-full rounded-[12px] border border-hair"
          />
          <div className="flex gap-1.5">
            <Button
              size="sm"
              onClick={() =>
                frame.current?.contentWindow?.postMessage(
                  { paperlume: "embed", type: "export", format: "png", width: 800 },
                  origin,
                )
              }
            >
              Ask it for an export
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDemo(false)}>
              Close demo
            </Button>
          </div>
          {lastExport && (
            <p className="text-[12px] text-fg-3">
              The embedded editor answered with <span className="font-mono">{lastExport}</span>, the way a host app
              receives it in <span className="font-mono">onExport</span>.
            </p>
          )}
        </div>
      )}
    </Section>
  )
}
