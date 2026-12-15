"use client"

import { Bot, Play } from "lucide-react"
import { useState } from "react"
import { handleMcpMessage, mcpClientConfig, MCP_TOOLS } from "@/lib/mcp"
import { renderDesignFile } from "@/lib/exporter"
import { useApi } from "@/lib/rest-api"
import { toast } from "@/lib/toast"
import { Button, Section, Select, TextField } from "../../ui"

/**
 * The MCP server (Stage 10, Platform): AI agents create designs. The
 * console runs the same handler an agent would call, in this browser,
 * where render_design makes a real image. The configuration points a
 * client at your own server; a stdio bridge ships in the repo for
 * clients that launch a local command.
 */
export function McpSection() {
  const endpoint = useApi((s) => s.endpoint)
  const [tool, setTool] = useState<string>("create_design")
  const [argsText, setArgsText] = useState(
    JSON.stringify(
      { template: "editorial", fields: { "headline.lead": "Made by an agent", "cta.button": "See it" } },
      null,
      2,
    ),
  )
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [image, setImage] = useState<string | null>(null)

  const run = async () => {
    let args: Record<string, unknown>
    try {
      args = JSON.parse(argsText) as Record<string, unknown>
    } catch {
      return toast("The arguments are not valid JSON.", { tone: "error" })
    }
    setBusy(true)
    setImage(null)
    try {
      const answer = await handleMcpMessage(
        { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: args } },
        {
          baseUrl: location.origin,
          render: async (design, type, width) => {
            const blob = await renderDesignFile(design, type as "png", width)
            return await new Promise<string>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = () => resolve(String(reader.result))
              reader.onerror = () => reject(new Error("Could not read the rendered image"))
              reader.readAsDataURL(blob)
            })
          },
        },
      )
      const content = (answer?.result as { content?: { type: string; text?: string; data?: string; mimeType?: string }[] })
        ?.content
      const img = content?.find((c) => c.type === "image")
      if (img?.data) setImage(`data:${img.mimeType ?? "image/png"};base64,${img.data}`)
      setResult(
        (content ?? [])
          .filter((c) => c.type === "text")
          .map((c) => c.text)
          .join("\n")
          .slice(0, 4000) || JSON.stringify(answer, null, 2).slice(0, 4000),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section title="MCP server" icon={<Bot size={15} />} defaultOpen={false}>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        AI agents create designs through the Model Context Protocol: list templates, create a design from fields,
        render it to an image. Try the tools here first; the console runs the same handler an agent calls, and
        rendering here makes a real image.
      </p>
      <div className="grid gap-1.5">
        {MCP_TOOLS.map((t) => (
          <p key={t.name} className="text-[12px] leading-[1.45] text-fg-3">
            <span className="font-mono font-[650] text-fg-2">{t.name}</span> — {t.description}
          </p>
        ))}
      </div>

      <Select
        label="Tool"
        value={tool}
        options={MCP_TOOLS.map((t) => ({ value: t.name, label: t.name }))}
        onChange={setTool}
      />
      <TextField label="Arguments (JSON)" value={argsText} onChange={setArgsText} multiline />
      <Button variant="primary" onClick={() => void run()} disabled={busy}>
        <Play size={15} /> {busy ? "Calling…" : "Call the tool"}
      </Button>
      {image && (
        // The image the tool rendered, shown as an agent would receive it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="Design rendered by the MCP tool" className="w-full rounded-[12px] border border-hair" />
      )}
      {result && (
        <pre className="max-h-64 overflow-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[11px] leading-[1.6] text-fg-2">
          {result}
        </pre>
      )}

      <p className="mt-1 text-[12px] font-[650] text-fg-2">Connect a client</p>
      <p className="text-[12px] leading-[1.45] text-fg-3">
        Point the client at your own server&apos;s <span className="font-mono">/api/mcp</span> with an API key from
        the REST API section. Clients that launch a local command can run the bridge in the repo instead:{" "}
        <span className="font-mono">node scripts/paperlume-mcp.mjs</span> with{" "}
        <span className="font-mono">PAPERLUME_URL</span> and <span className="font-mono">PAPERLUME_API_KEY</span> set.
      </p>
      <pre className="overflow-x-auto rounded-[12px] bg-card-2/70 px-3 py-2.5 font-mono text-[11px] leading-[1.6] text-fg-2">
        {mcpClientConfig(endpoint, "")}
      </pre>
    </Section>
  )
}
