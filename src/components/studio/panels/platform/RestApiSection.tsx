"use client"

import { Copy, KeyRound, Play, Server, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import {
  curlExample,
  fillTemplate,
  renderOnServer,
  useApi,
  validateRenderRequest,
  type RenderRequest,
  type RenderType,
} from "@/lib/rest-api"
import { renderDesignFile } from "@/lib/exporter"
import { toast } from "@/lib/toast"
import { TEMPLATES } from "@/templates/registry"
import { KINDS } from "@/templates/types"
import { Button, Section, Segmented, Select, TextField } from "../../ui"

/**
 * The REST API (Stage 10, Platform): keys, a render playground that
 * runs the same engine headless in this browser, and the settings to
 * send the same request to your own server. Keys are shown once and
 * stored as hashes; the hash is listed so a server can be configured
 * with it.
 */
export function RestApiSection() {
  return (
    <Section title="REST API" icon={<Server size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Fill a template and get an image: <span className="font-mono">POST /api/v1/render</span> with a template id
        and its fields. The playground renders here, headless, with the same engine the editor exports with. On your
        own server the same request needs a headless-browser worker for the pixels; until then it answers with the
        filled design and says so.
      </p>
      <Keys />
      <Playground />
    </Section>
  )
}

function Keys() {
  const keys = useApi((s) => s.keys)
  const [name, setName] = useState("")
  const [fresh, setFresh] = useState<string | null>(null)

  const create = async () => {
    const key = await useApi.getState().createKey(name)
    setFresh(key)
    setName("")
  }

  return (
    <div className="grid gap-2.5">
      <p className="text-[12px] font-[650] text-fg-2">API keys</p>
      {keys.map((k) => (
        <div key={k.id} className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <KeyRound size={14} className="flex-none text-fg-3" />
            <span className="min-w-0 flex-1 truncate text-[13px] font-[650]">{k.name}</span>
            <span className="font-mono text-[11.5px] text-fg-3">{k.prefix}…</span>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Revoke ${k.name}`}
              onClick={() => {
                useApi.getState().revokeKey(k.id)
                toast(`${k.name} revoked`, { tone: "success" })
              }}
            >
              <Trash2 size={13} /> Revoke
            </Button>
          </div>
          <p className="mt-1 break-all font-mono text-[10.5px] leading-[1.5] text-fg-3">
            hash for your server: {k.hash}
          </p>
        </div>
      ))}
      {fresh && (
        <div className="rounded-[14px] border border-hair bg-card-2/50 px-3 py-2.5">
          <p className="text-[12px] leading-[1.45] text-fg-3">
            Your new key, shown once. Only its hash is kept here, so copy it now.
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate font-mono text-[12px]">{fresh}</code>
            <Button
              size="sm"
              onClick={() => {
                void navigator.clipboard.writeText(fresh)
                toast("Key copied", { tone: "success" })
              }}
            >
              <Copy size={13} /> Copy key
            </Button>
          </div>
        </div>
      )}
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <TextField label="New key name" value={name} onChange={setName} placeholder="My website" />
        </div>
        <Button onClick={() => void create()}>Create key</Button>
      </div>
    </div>
  )
}

const SAMPLE_FIELDS = JSON.stringify(
  { "headline.lead": "Sale ends Friday", "headline.accent": "Up to 40% off", "cta.button": "Shop now" },
  null,
  2,
)

function Playground() {
  const endpoint = useApi((s) => s.endpoint)
  const [template, setTemplate] = useState("editorial")
  const [fieldsText, setFieldsText] = useState(SAMPLE_FIELDS)
  const [type, setType] = useState<RenderType>("png")
  const [width, setWidth] = useState("1200")
  const [serverKey, setServerKey] = useState("")
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [answer, setAnswer] = useState<string | null>(null)

  const options = useMemo(
    () =>
      TEMPLATES.map((t) => ({
        value: t.id,
        label: t.name,
        hint: t.id,
        group: KINDS[t.kind].label,
      })),
    [],
  )

  const request = (): RenderRequest | null => {
    let fields: Record<string, string>
    try {
      fields = JSON.parse(fieldsText) as Record<string, string>
    } catch {
      toast("The fields are not valid JSON.", { tone: "error" })
      return null
    }
    return { template, fields, type, width: Number(width) || 1200 }
  }

  const renderHere = async () => {
    const req = request()
    if (!req) return
    const checked = validateRenderRequest(req)
    if ("error" in checked) return toast(checked.error, { tone: "error" })
    setBusy(true)
    try {
      const design = fillTemplate(checked.request)
      const blob = await renderDesignFile(design, checked.request.type, checked.request.width)
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old)
        return URL.createObjectURL(blob)
      })
      setAnswer(null)
      toast("Rendered with the editor's own engine", { tone: "success" })
    } catch {
      toast("That render failed. Try a smaller width.", { tone: "error" })
    } finally {
      setBusy(false)
    }
  }

  const renderRemote = async () => {
    const req = request()
    if (!req) return
    if (!endpoint.trim()) return toast("Add your server's address first.", { tone: "error" })
    if (!serverKey.trim()) return toast("Paste an API key for your server.", { tone: "error" })
    setBusy(true)
    try {
      const result = await renderOnServer(endpoint, serverKey, req)
      if (!result.ok) return toast(result.error, { tone: "error", duration: 7000 })
      setAnswer(JSON.stringify(result.body, null, 2).slice(0, 4000))
      toast("Your server answered", { tone: "success" })
    } finally {
      setBusy(false)
    }
  }

  const req = (() => {
    try {
      return { template, fields: JSON.parse(fieldsText) as Record<string, string>, type, width: Number(width) || 1200 }
    } catch {
      return { template, type, width: Number(width) || 1200 }
    }
  })()

  return (
    <div className="grid gap-2.5">
      <p className="text-[12px] font-[650] text-fg-2">Render playground</p>
      <Select label="Template" value={template} options={options} onChange={setTemplate} />
      <TextField label="Fields (JSON)" value={fieldsText} onChange={setFieldsText} multiline />
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Segmented
            label="Image type"
            value={type}
            onChange={(v) => setType(v as RenderType)}
            options={[
              { value: "png", label: "PNG" },
              { value: "jpg", label: "JPG" },
              { value: "webp", label: "WebP" },
              { value: "svg", label: "SVG" },
            ]}
          />
        </div>
        <div className="w-[104px]">
          <TextField label="Width px" value={width} onChange={setWidth} inputMode="numeric" />
        </div>
      </div>
      <Button variant="primary" onClick={() => void renderHere()} disabled={busy}>
        <Play size={15} /> {busy ? "Rendering…" : "Render here"}
      </Button>
      {preview && (
        <div className="grid gap-2">
          {/* The rendered image itself, whatever type was asked for. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Rendered design" className="w-full rounded-[12px] border border-hair" />
          <Button
            size="sm"
            onClick={() => {
              const a = document.createElement("a")
              a.href = preview
              a.download = `${template}.${type}`
              a.click()
            }}
          >
            Download the image
          </Button>
        </div>
      )}

      <p className="mt-1 text-[12px] font-[650] text-fg-2">Your own server</p>
      <TextField
        label="Server address"
        value={endpoint}
        onChange={(v) => useApi.getState().setEndpoint(v)}
        placeholder="https://designs.example.com"
        type="url"
      />
      <TextField label="API key for your server" value={serverKey} onChange={setServerKey} placeholder="pl_live_…" />
      <Button onClick={() => void renderRemote()} disabled={busy}>
        <Server size={15} /> Send to my server
      </Button>
      <pre className="overflow-x-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[11px] leading-[1.6] text-fg-2">
        {curlExample(endpoint, serverKey, req)}
      </pre>
      {answer && (
        <pre className="max-h-64 overflow-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[11px] leading-[1.6] text-fg-2">
          {answer}
        </pre>
      )}
      <p className="text-[12px] leading-[1.45] text-fg-3">
        On your server, set <span className="font-mono">PAPERLUME_API_KEYS</span> to your keys&apos; hashes and{" "}
        <span className="font-mono">PAPERLUME_RENDER_WORKER_URL</span> to a headless-browser worker that turns a filled
        design into an image. <span className="font-mono">GET /api/v1/templates</span> lists every template and its
        fillable fields.
      </p>
    </div>
  )
}
