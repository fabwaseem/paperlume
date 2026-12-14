"use client"

import { Blocks, Download, Plus, Trash2 } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  designSummary,
  PERMISSION_LABELS,
  pluginDocument,
  pluginMay,
  readPluginMessage,
  sanitizePluginElement,
  setContentPath,
  usePlugins,
  validateManifest,
  type InstalledPlugin,
  type PluginExporterContribution,
} from "@/lib/plugins"
import { useStudio } from "@/lib/store"
import { toast } from "@/lib/toast"
import { Button, Section, Switch, TextField } from "../../ui"

/**
 * Plugins (Stage 10, Platform): sample plugins and your own, each in a
 * sandboxed iframe. The bridge here is the only way a plugin touches
 * the design, and it checks the manifest's permissions on every
 * message. Elements a plugin adds are sanitised before they land.
 */
export function PluginsSection() {
  const plugins = usePlugins((s) => s.plugins)
  return (
    <Section title="Plugins" icon={<Blocks size={15} />} count={plugins.filter((p) => p.enabled).length}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Plugins add elements, panels and exporters. Each runs sandboxed, away from your designs and storage, and can
        only do what its permissions below allow. The samples ship with Paperlume; your own install from a manifest
        and one HTML document, kept in this browser.
      </p>
      {plugins.map((plugin) => (
        <PluginCard key={plugin.manifest.id} plugin={plugin} />
      ))}
      <InstallPlugin />
    </Section>
  )
}

function PluginCard({ plugin }: { plugin: InstalledPlugin }) {
  const { manifest } = plugin
  const [panelOpen, setPanelOpen] = useState(false)
  const [exporting, setExporting] = useState<string | null>(null)
  const contributes = manifest.contributes ?? {}

  const addContribution = (element: Record<string, unknown>, name: string) => {
    const el = sanitizePluginElement(element)
    useStudio.getState().update((d) => {
      d.elements = [...d.elements, el]
    })
    toast(`${name} added to your design`, { tone: "success" })
  }

  return (
    <div className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-[700]">
            {manifest.name} <span className="font-mono text-[11px] font-normal text-fg-3">v{manifest.version}</span>
            {plugin.sample && <span className="ml-1.5 rounded-full bg-card-2 px-1.5 py-0.5 text-[10px] font-[700] text-fg-3">sample</span>}
          </p>
          <p className="mt-0.5 text-[12px] leading-[1.45] text-fg-3">{manifest.description}</p>
          <p className="mt-1 text-[11.5px] leading-[1.45] text-fg-3">
            {manifest.permissions.map((p) => PERMISSION_LABELS[p]).join(" · ")}
          </p>
        </div>
        <Switch
          checked={plugin.enabled}
          onChange={(v) => usePlugins.getState().setEnabled(manifest.id, v)}
          label={`Enable ${manifest.name}`}
        />
      </div>

      {plugin.enabled && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(contributes.elements ?? []).map((c) => (
            <Button key={c.id} size="sm" onClick={() => addContribution(c.element, c.name)}>
              <Plus size={13} /> Add {c.name}
            </Button>
          ))}
          {contributes.panel && (
            <Button size="sm" onClick={() => setPanelOpen(!panelOpen)} aria-expanded={panelOpen}>
              {panelOpen ? "Close panel" : `Open ${contributes.panel.title}`}
            </Button>
          )}
          {(contributes.exporters ?? []).map((c) => (
            <Button key={c.id} size="sm" disabled={exporting === c.id} onClick={() => setExporting(c.id)}>
              <Download size={13} /> {exporting === c.id ? "Exporting…" : c.name}
            </Button>
          ))}
          {!plugin.sample && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => usePlugins.getState().remove(manifest.id)}
              aria-label={`Remove ${manifest.name}`}
            >
              <Trash2 size={13} /> Remove
            </Button>
          )}
        </div>
      )}

      {plugin.enabled && panelOpen && contributes.panel && (
        <PluginFrame plugin={plugin} title={contributes.panel.title} className="mt-2.5 h-[220px] w-full rounded-[12px] border border-hair bg-white" />
      )}
      {plugin.enabled && exporting && (
        <ExporterRun
          plugin={plugin}
          exporter={(contributes.exporters ?? []).find((e) => e.id === exporting)!}
          onDone={() => setExporting(null)}
        />
      )}
    </div>
  )
}

/**
 * One plugin iframe and its bridge. Messages are accepted only from
 * this frame's window, checked against the manifest's permissions,
 * and acted on through the same store the editor uses, so plugin
 * edits are ordinary undo steps.
 */
function PluginFrame({
  plugin,
  title,
  className,
  onExportFile,
  runExporter,
}: {
  plugin: InstalledPlugin
  title: string
  className?: string
  onExportFile?: (filename: string, content: string) => void
  runExporter?: PluginExporterContribution
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  const ready = useRef(false)

  const sendDesign = useCallback(
    (type: "init" | "design") => {
      const win = ref.current?.contentWindow
      if (!win || !plugin.manifest.permissions.includes("design:read")) return
      win.postMessage(
        { paperlume: 1, type, design: designSummary(useStudio.getState().design) },
        "*",
      )
    },
    [plugin.manifest.permissions],
  )

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return
      const message = readPluginMessage(e.data)
      if (!message) return
      if (!pluginMay(plugin.manifest, message)) {
        toast(`${plugin.manifest.name} tried something its permissions do not allow`, { tone: "error" })
        return
      }
      switch (message.type) {
        case "ready": {
          ready.current = true
          sendDesign("init")
          if (runExporter) {
            ref.current?.contentWindow?.postMessage(
              {
                paperlume: 1,
                type: "run-exporter",
                exporterId: runExporter.id,
                design: plugin.manifest.permissions.includes("design:read")
                  ? designSummary(useStudio.getState().design)
                  : undefined,
              },
              "*",
            )
          }
          break
        }
        case "add-element": {
          const el = sanitizePluginElement(message.element)
          useStudio.getState().update((d) => {
            d.elements = [...d.elements, el]
          })
          break
        }
        case "set-content": {
          let ok = false
          useStudio.getState().update((d) => {
            ok = setContentPath(d, message.path, message.value)
          })
          if (!ok) toast(`${plugin.manifest.name} cannot change ${message.path}`, { tone: "error" })
          break
        }
        case "export-file":
          onExportFile?.(message.filename, message.content)
          break
        case "toast":
          toast(message.message, { tone: "success" })
          break
      }
    }
    addEventListener("message", onMessage)
    return () => removeEventListener("message", onMessage)
  }, [plugin, sendDesign, onExportFile, runExporter])

  // Keep a panel plugin's view of the design current while it is open.
  useEffect(() => {
    if (runExporter) return
    return useStudio.subscribe(() => {
      if (ready.current) sendDesign("design")
    })
  }, [sendDesign, runExporter])

  return (
    <iframe
      ref={ref}
      title={title}
      sandbox="allow-scripts"
      srcDoc={pluginDocument(plugin.html)}
      className={className}
    />
  )
}

/** Runs one exporter in a hidden frame and downloads the file it hands back. */
function ExporterRun({
  plugin,
  exporter,
  onDone,
}: {
  plugin: InstalledPlugin
  exporter: PluginExporterContribution
  onDone: () => void
}) {
  const done = useRef(false)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!done.current) {
        toast(`${plugin.manifest.name} did not answer. Nothing was exported.`, { tone: "error" })
        onDone()
      }
    }, 8000)
    return () => clearTimeout(timer)
  }, [plugin.manifest.name, onDone])

  return (
    <PluginFrame
      plugin={plugin}
      title={`${plugin.manifest.name} exporter`}
      className="hidden"
      runExporter={exporter}
      onExportFile={(filename, content) => {
        if (done.current) return
        done.current = true
        const safe = filename.replace(/[^\w.-]+/g, "-") || `export.${exporter.extension}`
        const url = URL.createObjectURL(new Blob([content], { type: exporter.mime }))
        const a = document.createElement("a")
        a.href = url
        a.download = safe.endsWith(`.${exporter.extension}`) ? safe : `${safe}.${exporter.extension}`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 4000)
        toast(`${plugin.manifest.name} exported ${a.download}`, { tone: "success" })
        onDone()
      }}
    />
  )
}

function InstallPlugin() {
  const [open, setOpen] = useState(false)
  const [manifestText, setManifestText] = useState("")
  const [html, setHtml] = useState("")

  const install = () => {
    let raw: unknown
    try {
      raw = JSON.parse(manifestText)
    } catch {
      return toast("The manifest is not valid JSON.", { tone: "error" })
    }
    const checked = validateManifest(raw)
    if ("error" in checked) return toast(checked.error, { tone: "error" })
    const problem = usePlugins.getState().install(checked.manifest, html)
    if (problem) return toast(problem, { tone: "error" })
    toast(`${checked.manifest.name} installed`, { tone: "success" })
    setManifestText("")
    setHtml("")
    setOpen(false)
  }

  if (!open) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
        <Plus size={13} /> Install your own plugin
      </Button>
    )
  }
  return (
    <div className="grid gap-2.5 rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Paste a manifest (id, name, version, description, permissions, contributes) and the plugin&apos;s HTML. Inside
        the HTML, a <span className="font-mono">paperlume</span> object is ready:{" "}
        <span className="font-mono">addElement</span>, <span className="font-mono">setContent</span>,{" "}
        <span className="font-mono">onDesign</span>, <span className="font-mono">onExport</span>,{" "}
        <span className="font-mono">exportFile</span>, <span className="font-mono">toast</span>, then{" "}
        <span className="font-mono">ready()</span>.
      </p>
      <TextField label="Manifest JSON" value={manifestText} onChange={setManifestText} multiline placeholder='{"id":"my-plugin",…}' />
      <TextField label="Plugin HTML" value={html} onChange={setHtml} multiline placeholder="<button>…</button><script>paperlume.ready()</script>" />
      <div className="flex gap-2">
        <Button size="sm" variant="primary" onClick={install}>
          Install plugin
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
